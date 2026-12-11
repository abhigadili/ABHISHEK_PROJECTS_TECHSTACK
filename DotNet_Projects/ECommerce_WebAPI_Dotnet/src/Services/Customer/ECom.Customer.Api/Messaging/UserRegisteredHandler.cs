using ECom.Contracts;
using ECom.Customer.Api.Data;
using ECom.Customer.Api.Domain;
using ECom.Messaging;
using Microsoft.EntityFrameworkCore;

namespace ECom.Customer.Api.Messaging;

/// <summary>Kafka user-events: Identity registered a user -> create the matching customer profile (no synchronous coupling).</summary>
public class UserRegisteredHandler(CustomerDb db) : IMessageHandler<UserRegistered>
{
    public async Task HandleAsync(UserRegistered m, CancellationToken ct)
    {
        if (await db.Customers.IgnoreQueryFilters().AnyAsync(c => c.UserId == m.UserId, ct)) return;
        db.Customers.Add(new CustomerProfile { UserId = m.UserId, UserName = m.UserName, Email = m.Email, FirstName = m.FirstName, LastName = m.LastName });
    }
}
