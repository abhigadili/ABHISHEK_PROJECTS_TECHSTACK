using System.Text.RegularExpressions;
using ECom.Common.Web;
using Serilog.Context;

namespace ECom.Gateway.Api;

/// <summary>Front-end log intake. Batches of events from every UI unit are validated, size-capped, sanitised (no log injection) and
/// written through the normal pipeline with Service="web-ui", so they appear next to backend logs in Kibana (correlated by CorrelationId).</summary>
public static class ClientLogs
{
    public record ClientLogEvent(string? Level, string? Message, string? Unit, string? Route, string? CorrelationId, string? UserId, string? Timestamp, string? Stack, string? Build, Dictionary<string, object?>? Data);
    public record ClientLogBatch(string? Unit, List<ClientLogEvent>? Events);

    private static readonly Regex Control = new(@"[\u0000-\u001f\u007f]+", RegexOptions.Compiled);
    private const int MaxEvents = 50, MaxMessage = 1500, MaxStack = 4000;
    private static string Clean(string? s, int max) { if (string.IsNullOrEmpty(s)) return ""; var t = Control.Replace(s, " "); return t.Length > max ? t[..max] : t; }

    public static IResult Handle(ClientLogBatch? batch, ILoggerFactory lf, HttpContext ctx)
    {
        if (batch?.Events is null || batch.Events.Count == 0) return Results.Problem("events[] is required", statusCode: 400);
        var log = lf.CreateLogger("web-ui"); var accepted = 0; var ip = ctx.Connection.RemoteIpAddress?.ToString();
        foreach (var e in batch.Events.Take(MaxEvents))
        {
            var level = (e.Level ?? "info").ToLowerInvariant() switch { "debug" => LogLevel.Debug, "warn" or "warning" => LogLevel.Warning, "error" => LogLevel.Error, _ => LogLevel.Information };
            using (LogContext.PushProperty("Service", "web-ui"))
            using (LogContext.PushProperty("CorrelationId", Clean(e.CorrelationId, 64)))
            using (LogContext.PushProperty("Unit", Clean(e.Unit ?? batch.Unit, 40)))
            using (LogContext.PushProperty("UserId", Clean(e.UserId, 64)))
            {
                var data = e.Data is { Count: > 0 } ? e.Data.Take(20).ToDictionary(k => Clean(k.Key, 60), k => (object?)Clean(k.Value?.ToString(), 300)) : null;
                log.Log(level, "{EventCategory:l}/{EventAction:l} {EventOutcome:l}: {ClientMessage} route={Route} build={Build} ip={ClientIp} data={ClientData} stack={ClientStack}", "client", "log", level >= LogLevel.Error ? "failure" : "success",
                    Clean(e.Message, MaxMessage), Clean(e.Route, 200), Clean(e.Build, 20), ip, data, Clean(e.Stack, MaxStack));
            }
            accepted++;
        }
        return Results.Accepted(value: new { accepted });
    }
}
