using ECom.Cart.Api.Application;
using ECom.Contracts;
using ECom.Messaging;

namespace ECom.Cart.Api.Messaging;

/// <summary>Kafka order-events: once an order is placed, the user's cart is emptied.</summary>
public class OrderPlacedHandler(ICartStore store) : IMessageHandler<OrderPlaced>
{
    public Task HandleAsync(OrderPlaced m, CancellationToken ct) => store.ClearAsync(m.UserId, ct);
}
