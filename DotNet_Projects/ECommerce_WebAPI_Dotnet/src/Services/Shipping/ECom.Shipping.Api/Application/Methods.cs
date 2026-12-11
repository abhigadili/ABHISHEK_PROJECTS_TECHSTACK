namespace ECom.Shipping.Api.Application;

public record ShippingQuote(string Method, string Carrier, decimal Cost, int Days);

/// <summary>Strategy pattern: one class per shipping method (rate + carrier + transit time).</summary>
public interface IShippingMethod
{
    string Key { get; }
    string Carrier { get; }
    ShippingQuote Quote(int quantity, string country);
}

public class EconomyShipping : IShippingMethod
{
    public string Key => "economy"; public string Carrier => "IndiaPost";
    public ShippingQuote Quote(int q, string c) => new(Key, Carrier, 40 + 10 * q, 8);
}
public class StandardShipping : IShippingMethod
{
    public string Key => "standard"; public string Carrier => "BlueDart";
    public ShippingQuote Quote(int q, string c) => new(Key, Carrier, 60 + 20 * q, 5);
}
public class ExpressShipping : IShippingMethod
{
    public string Key => "express"; public string Carrier => "FedEx";
    public ShippingQuote Quote(int q, string c) => new(Key, Carrier, 150 + 40 * q, 2);
}

/// <summary>Factory pattern: resolves the shipping method strategy by key.</summary>
public class ShippingMethodFactory(IEnumerable<IShippingMethod> methods)
{
    private readonly Dictionary<string, IShippingMethod> _map = methods.ToDictionary(m => m.Key, StringComparer.OrdinalIgnoreCase);
    public IShippingMethod For(string key) => _map.TryGetValue(key, out var m) ? m : _map["standard"];
    public IEnumerable<string> Keys => _map.Keys;
}

public static class ShipmentRules
{
    /// <summary>Legal forward-only transitions of a shipment.</summary>
    public static bool CanMove(Domain.ShipmentStatus from, Domain.ShipmentStatus to) => (from, to) switch
    {
        (Domain.ShipmentStatus.Created, Domain.ShipmentStatus.Packed) => true,
        (Domain.ShipmentStatus.Packed, Domain.ShipmentStatus.Shipped) => true,
        (Domain.ShipmentStatus.Shipped, Domain.ShipmentStatus.OutForDelivery) => true,
        (Domain.ShipmentStatus.OutForDelivery, Domain.ShipmentStatus.Delivered) => true,
        (Domain.ShipmentStatus.Created or Domain.ShipmentStatus.Packed, Domain.ShipmentStatus.Cancelled) => true,
        _ => false
    };
}
