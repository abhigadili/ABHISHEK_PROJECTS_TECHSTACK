using System.Collections.Concurrent;
using Polly;
using Polly.CircuitBreaker;
using Polly.Retry;

namespace ECom.Payment.Api.Application;

public record ChargeRequest(Guid OrderId, decimal Amount, string Currency, string? Token);
public record ChargeResult(bool Success, string? Reference, string? FailureReason);
public class TransientGatewayException(string m) : Exception(m);

/// <summary>Strategy pattern: each payment method is an independent provider (all simulated, no real PSP is called).</summary>
public interface IPaymentProvider
{
    string Method { get; }
    Task<ChargeResult> ChargeAsync(ChargeRequest r, CancellationToken ct);
    Task<string> RefundAsync(string originalRef, decimal amount, CancellationToken ct);
}

public abstract class SimulatedProviderBase(string method, string prefix) : IPaymentProvider
{
    private static readonly ConcurrentDictionary<string, int> Attempts = new();   // for the "flaky" demo token
    public string Method => method;
    public Task<ChargeResult> ChargeAsync(ChargeRequest r, CancellationToken ct)
    {
        var t = r.Token ?? "";
        if (t.Contains("decline", StringComparison.OrdinalIgnoreCase) || t.Contains("fail", StringComparison.OrdinalIgnoreCase))
            return Task.FromResult(new ChargeResult(false, null, $"{method} payment was declined by the issuer"));
        if (t.Contains("flaky", StringComparison.OrdinalIgnoreCase) && Attempts.AddOrUpdate(r.OrderId + t, 1, (_, n) => n + 1) < 3)
            throw new TransientGatewayException("Gateway timeout (simulated, will succeed on retry)");   // exercises Polly retry
        if (r.Amount > 500000m) return Task.FromResult(new ChargeResult(false, null, "Amount exceeds the per-transaction limit"));
        return Task.FromResult(new ChargeResult(true, $"{prefix}_{Guid.NewGuid():N}"[..28], null));
    }
    public Task<string> RefundAsync(string originalRef, decimal amount, CancellationToken ct) => Task.FromResult($"rf_{prefix}_{Guid.NewGuid():N}"[..28]);
}
public class CardProvider() : SimulatedProviderBase("card", "ch");
public class UpiProvider() : SimulatedProviderBase("upi", "upi");
public class WalletProvider() : SimulatedProviderBase("wallet", "wal");
public class CodProvider() : SimulatedProviderBase("cod", "cod");

/// <summary>Factory pattern: picks the provider for a payment method.</summary>
public class PaymentProviderFactory(IEnumerable<IPaymentProvider> providers)
{
    private readonly Dictionary<string, IPaymentProvider> _map = providers.ToDictionary(p => p.Method, StringComparer.OrdinalIgnoreCase);
    public IPaymentProvider For(string method) => _map.TryGetValue(method, out var p) ? p : throw new NotSupportedException($"Unsupported payment method '{method}'");
    public IEnumerable<string> Methods => _map.Keys;
}

/// <summary>Retry (exponential backoff + jitter) + Circuit Breaker around the (simulated) payment gateway, via Polly v8 pipelines.</summary>
public class ResilientGateway
{
    private readonly ResiliencePipeline<ChargeResult> _pipeline = new ResiliencePipelineBuilder<ChargeResult>()
        .AddRetry(new RetryStrategyOptions<ChargeResult>
        {
            ShouldHandle = new PredicateBuilder<ChargeResult>().Handle<TransientGatewayException>(),
            MaxRetryAttempts = 3, Delay = TimeSpan.FromMilliseconds(200), BackoffType = DelayBackoffType.Exponential, UseJitter = true
        })
        .AddCircuitBreaker(new CircuitBreakerStrategyOptions<ChargeResult>
        {
            ShouldHandle = new PredicateBuilder<ChargeResult>().Handle<TransientGatewayException>(),
            FailureRatio = 0.9, MinimumThroughput = 10, SamplingDuration = TimeSpan.FromSeconds(30), BreakDuration = TimeSpan.FromSeconds(20)
        }).Build();

    public async Task<ChargeResult> ChargeAsync(IPaymentProvider p, ChargeRequest r, CancellationToken ct)
    {
        try { return await _pipeline.ExecuteAsync(async t => await p.ChargeAsync(r, t), ct); }
        catch (TransientGatewayException ex) { return new ChargeResult(false, null, "Payment gateway unavailable: " + ex.Message); }
        catch (BrokenCircuitException) { return new ChargeResult(false, null, "Payment gateway temporarily unavailable (circuit open)"); }
    }
}
