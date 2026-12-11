namespace ECom.Common.Web;

/// <summary>Ambient correlation id (flows through async calls, HTTP headers and message envelopes).</summary>
public static class CorrelationContext
{
    private static readonly AsyncLocal<string?> _current = new();
    public static string? Current { get => _current.Value; set => _current.Value = value; }
    public const string Header = "X-Correlation-Id";
}
