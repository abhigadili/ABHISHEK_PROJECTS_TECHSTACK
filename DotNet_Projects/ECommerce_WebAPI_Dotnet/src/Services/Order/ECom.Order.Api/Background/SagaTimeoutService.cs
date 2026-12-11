using Microsoft.Extensions.Logging;
using ECom.Common.Logging;
using ECom.Messaging;
using ECom.Order.Api.Application;
using ECom.Order.Api.Data;
using ECom.Order.Api.Domain;
using Microsoft.EntityFrameworkCore;

namespace ECom.Order.Api.Background;

/// <summary>Saga timeouts: a saga stuck in an Awaiting* state is pushed through the compensation path.</summary>
public class SagaTimeoutService(IServiceScopeFactory scopes, IConfiguration cfg, ILogger<SagaTimeoutService> log) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stop)
    {
        var timeout = TimeSpan.FromSeconds(cfg.GetValue("Saga:TimeoutSeconds", 120));
        while (!stop.IsCancellationRequested)
        {
            try
            {
                await Task.Delay(TimeSpan.FromSeconds(15), stop);
                using var scope = scopes.CreateScope();
                var db = scope.ServiceProvider.GetRequiredService<OrderDb>();
                var cutoff = DateTime.UtcNow - timeout;
                var stuck = await db.Sagas.Where(s => (s.State == SagaState.AwaitingInventory || s.State == SagaState.AwaitingPayment || s.State == SagaState.AwaitingShipment) && s.LastUpdatedAt < cutoff).Select(s => s.OrderId).ToListAsync(stop);
                foreach (var id in stuck)
                {
                    log.EventFail("saga", "timeout", "Saga for order {OrderId} timed out", null, LogLevel.Warning, id);
                    await scope.ServiceProvider.GetRequiredService<SagaOrchestrator>().HandleAsync(new SagaReply(id, SagaEvent.Timeout, "Order timed out"), stop);
                    await db.SaveChangesAsync(stop);
                }
            }
            catch (OperationCanceledException) { }
            catch (Exception ex) { log.EventFail("saga", "timeout-scan", "Saga timeout scan failed: {Reason}", null, LogLevel.Warning, ex.Message); }
        }
    }
}
