using System.Text.RegularExpressions;
using ECom.Common.Web;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Serilog;
using Serilog.Configuration;
using Serilog.Core;
using Serilog.Debugging;
using Serilog.Events;
using Serilog.Sinks.Elasticsearch;

namespace ECom.Common.Logging;

/// <summary>
/// One place that configures structured logging for every service: console + (optional) Elasticsearch, enrichers, masking.
/// Config keys: Logging:Elasticsearch:Enabled (default true), :Url (default http://localhost:29200), :IndexPrefix (default ecom-logs), :Environment.
/// Elasticsearch being down never affects a service: the sink buffers, retries with back-off and drops oldest events (see SelfLog note).
/// </summary>
public static class EComLogging
{
    public static LoggerConfiguration Configure(LoggerConfiguration lc, IConfiguration cfg, string serviceName)
    {
        var env = cfg["Logging:Elasticsearch:Environment"] ?? cfg["ASPNETCORE_ENVIRONMENT"] ?? "Development";
        lc.ReadFrom.Configuration(cfg)
          .Enrich.FromLogContext().Enrich.WithMachineName().Enrich.WithThreadId()
          .Enrich.With(new CorrelationEnricher(), new MaskingEnricher())
          .Enrich.WithProperty("Service", serviceName).Enrich.WithProperty("Environment", env)
          .WriteTo.Console(outputTemplate: "[{Timestamp:HH:mm:ss} {Level:u3}] {Service} {Message:lj} {Properties:j}{NewLine}{Exception}");

        if (cfg.GetValue("Logging:Elasticsearch:Enabled", true))
        {
            var url = cfg["Logging:Elasticsearch:Url"] ?? "http://localhost:29200";
            var prefix = cfg["Logging:Elasticsearch:IndexPrefix"] ?? "ecom-logs";
            lc.WriteTo.Elasticsearch(new ElasticsearchSinkOptions(new Uri(url))
            {
                IndexFormat = prefix + "-{0:yyyy.MM.dd}",             // one index per day
                AutoRegisterTemplate = true,
                AutoRegisterTemplateVersion = AutoRegisterTemplateVersion.ESv7,
                TemplateName = prefix + "-template",
                TypeName = null,                                      // no mapping types (Elasticsearch 8)
                BatchAction = ElasticOpType.Create,                    // required for data streams / ES 8 bulk semantics
                BatchPostingLimit = 50, Period = TimeSpan.FromSeconds(2), QueueSizeLimit = 10000,
                EmitEventFailure = EmitEventFailureHandling.WriteToSelfLog,
                NumberOfShards = 1, NumberOfReplicas = 0,
                ModifyConnectionSettings = c => c.RequestTimeout(TimeSpan.FromSeconds(4)).MaxRetryTimeout(TimeSpan.FromSeconds(8)).ServerCertificateValidationCallback((_, _, _, _) => true),
                MinimumLogEventLevel = LogEventLevel.Debug,
            });
            // Delivery problems are reported once per minute on stderr, never thrown.
            var last = DateTime.MinValue;
            SelfLog.Enable(m => { var now = DateTime.UtcNow; if (now - last > TimeSpan.FromMinutes(1)) { last = now; Console.Error.WriteLine("[logging] Elasticsearch sink: " + (m.Length > 240 ? m[..240] : m)); } });
        }
        return lc;
    }

    /// <summary>Structured success event: {EventCategory}/{EventAction} {EventOutcome}=success + the message properties.</summary>
    public static void EventOk(this Microsoft.Extensions.Logging.ILogger log, string category, string action, string template, params object?[] args)
        => log.Log(LogLevel.Information, "{EventCategory:l}/{EventAction:l} {EventOutcome:l}: " + template, Prefix(category, action, "success", args));

    /// <summary>Structured failure event (Warning by default, Error when an exception is attached or level says so).</summary>
    public static void EventFail(this Microsoft.Extensions.Logging.ILogger log, string category, string action, string template, Exception? ex = null, LogLevel level = LogLevel.Warning, params object?[] args)
        => log.Log(ex is not null && level < LogLevel.Error ? LogLevel.Error : level, ex, "{EventCategory:l}/{EventAction:l} {EventOutcome:l}: " + template, Prefix(category, action, "failure", args));

    private static object?[] Prefix(string category, string action, string outcome, object?[] args) => new object?[] { category, action, outcome }.Concat(args).ToArray();
}

/// <summary>Adds CorrelationId from the ambient correlation context when the event does not carry one already.</summary>
public sealed class CorrelationEnricher : ILogEventEnricher
{
    public void Enrich(LogEvent e, ILogEventPropertyFactory f)
    {
        if (e.Properties.ContainsKey("CorrelationId")) return;
        var id = CorrelationContext.Current; if (!string.IsNullOrEmpty(id)) e.AddPropertyIfAbsent(f.CreateProperty("CorrelationId", id));
    }
}

/// <summary>Redacts secrets in any logged property (passwords, tokens, cards, authorization headers) and in bearer-looking strings.</summary>
public sealed class MaskingEnricher : ILogEventEnricher
{
    private static readonly Regex Key = new("pass(word)?|pwd|secret|token|authorization|apikey|api_key|cardnumber|card_number|cvv|cvc|otp", RegexOptions.IgnoreCase | RegexOptions.Compiled);
    private static readonly Regex Bearer = new(@"(Bearer\s+)[A-Za-z0-9\-_\.=+/]{12,}", RegexOptions.Compiled);
    private static readonly Regex Json = new("(\"(?:password|newPassword|currentPassword|token|accessToken|refreshToken|paymentToken|secret|cardNumber|cvv)\"\\s*:\\s*)\"[^\"]*\"", RegexOptions.IgnoreCase | RegexOptions.Compiled);
    private static readonly Regex Kv = new(@"(?i)\b(pass(?:word)?|pwd|secret|token|api_?key|cvv|cvc|card_?number)(\s*[=:]\s*)[^\s,;&""']+", RegexOptions.Compiled);
    public const string Mask = "***";

    public void Enrich(LogEvent e, ILogEventPropertyFactory f)
    {
        foreach (var (name, value) in e.Properties.ToList())
        {
            var masked = Mask_(name, value, f); if (!ReferenceEquals(masked, value)) e.AddOrUpdateProperty(new LogEventProperty(name, masked));
        }
    }
    private static LogEventPropertyValue Mask_(string name, LogEventPropertyValue v, ILogEventPropertyFactory f)
    {
        if (Key.IsMatch(name) && v is not StructureValue and not DictionaryValue and not SequenceValue && !name.Equals("EventOutcome")) return new ScalarValue(Mask);
        switch (v)
        {
            case ScalarValue { Value: string s }: var t = Kv.Replace(Json.Replace(Bearer.Replace(s, "$1" + Mask), "$1\"" + Mask + "\""), "$1$2" + Mask); return ReferenceEquals(t, s) || t == s ? v : new ScalarValue(t);
            case StructureValue sv: return new StructureValue(sv.Properties.Select(p => new LogEventProperty(p.Name, Mask_(p.Name, p.Value, f))), sv.TypeTag);
            case DictionaryValue dv: return new DictionaryValue(dv.Elements.Select(kv => new KeyValuePair<ScalarValue, LogEventPropertyValue>(kv.Key, kv.Key.Value is string k && Key.IsMatch(k) ? new ScalarValue(Mask) : Mask_(kv.Key.Value?.ToString() ?? "", kv.Value, f))));
            case SequenceValue sq: return new SequenceValue(sq.Elements.Select(x => Mask_("", x, f)));
            default: return v;
        }
    }
}
