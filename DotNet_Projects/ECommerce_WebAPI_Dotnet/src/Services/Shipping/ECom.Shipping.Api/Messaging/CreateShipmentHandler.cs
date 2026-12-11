using Microsoft.Extensions.Logging;
using ECom.Common.Logging;
using ECom.Contracts;
using ECom.Messaging;
using ECom.Shipping.Api.Application;
using ECom.Shipping.Api.Data;
using ECom.Shipping.Api.Domain;
using Microsoft.EntityFrameworkCore;

namespace ECom.Shipping.Api.Messaging;

/// <summary>RabbitMQ shipping.create: build the shipment (idempotent), reply to the saga, and publish ShipmentStatusChanged (Kafka).</summary>
public class CreateShipmentHandler(ShippingDb db, ShippingMethodFactory methods, ILogger<CreateShipmentHandler> log) : IMessageHandler<CreateShipmentCommand>
{
    public async Task HandleAsync(CreateShipmentCommand m, CancellationToken ct)
    {
        var route = MessageRoute.Rabbit(Rabbit.RepliesExchange, Rabbit.KeyOrderReply);
        var existing = await db.Shipments.FirstOrDefaultAsync(s => s.OrderId == m.OrderId, ct);
        if (existing is not null) { db.Enqueue(new ShipmentCreated(m.OrderId, existing.Id, existing.TrackingNumber, existing.Carrier, existing.Cost, existing.EstimatedDelivery), route); return; }

        if (string.IsNullOrWhiteSpace(m.Address.PostalCode) || string.IsNullOrWhiteSpace(m.Address.Line1))
        { log.EventFail("shipping", "create", "Shipment for order {OrderId} rejected: address incomplete", null, LogLevel.Warning, m.OrderId); db.Enqueue(new ShipmentFailed(m.OrderId, "Shipping address is incomplete"), route); return; }

        var method = methods.For(m.ShippingMethod);
        var quote = method.Quote(m.TotalQuantity, m.Address.Country);
        var s = new Shipment
        {
            OrderId = m.OrderId, UserId = m.UserId, ShippingMethod = quote.Method, Carrier = quote.Carrier, Cost = quote.Cost, Status = ShipmentStatus.Created,
            TrackingNumber = $"ECM{DateTime.UtcNow:yyMMdd}{Random.Shared.Next(100000, 999999)}", EstimatedDelivery = DateTime.UtcNow.AddDays(quote.Days),
            Address = new ShipmentAddress { FullName = m.Address.FullName, Line1 = m.Address.Line1, Line2 = m.Address.Line2, City = m.Address.City, State = m.Address.State, PostalCode = m.Address.PostalCode, Country = m.Address.Country, Phone = m.Address.Phone }
        };
        s.Events.Add(new ShipmentEvent { Status = ShipmentStatus.Created, Note = "Shipment created" });
        db.Shipments.Add(s);
        db.Enqueue(new ShipmentCreated(m.OrderId, s.Id, s.TrackingNumber, s.Carrier, s.Cost, s.EstimatedDelivery), route);
        db.Enqueue(new ShipmentStatusChanged(s.Id, m.OrderId, m.UserId, s.TrackingNumber, nameof(ShipmentStatus.Created)), MessageRoute.Kafka(Topics.ShippingEvents, m.OrderId.ToString()));
        log.EventOk("shipping", "create", "Shipment {ShipmentId} created for order {OrderId}: {Carrier} tracking {Tracking}", s.Id, m.OrderId, s.Carrier, s.TrackingNumber);
    }
}
