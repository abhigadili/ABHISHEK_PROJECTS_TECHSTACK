namespace ECom.Common.Domain;

public interface IEntity { Guid Id { get; } }
public interface ISoftDelete { bool IsDeleted { get; set; } DateTime? DeletedAt { get; set; } }
public interface IAuditable { DateTime CreatedAt { get; set; } DateTime? UpdatedAt { get; set; } }
/// <summary>Anything owned by a user (used by resource-based authorization).</summary>
public interface IOwnedResource { Guid OwnerUserId { get; } }

/// <summary>Base entity: Guid key, audit fields, soft delete and a concurrency stamp (optimistic concurrency).</summary>
public abstract class Entity : IEntity, ISoftDelete, IAuditable
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }
    public Guid ConcurrencyStamp { get; set; } = Guid.NewGuid();
}
