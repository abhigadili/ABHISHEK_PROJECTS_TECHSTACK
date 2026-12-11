# Technology map — requirement → implementation → where to look

| Requirement | Implementation | Location |
|---|---|---|
| ASP.NET Core / Web API | .NET 8 controllers + one minimal-API service (Review) | `Services/*/Controllers`, `Review/Endpoints` |
| API versioning | `Asp.Versioning` `/api/v1/...` | every controller `[ApiVersion("1.0")]` |
| Swagger | per-service Swashbuckle with JWT button, aggregated in the gateway | `http://localhost:26080/swagger` |
| EF Core | Pomelo MySQL 8.0.2, Fluent API, owned types, TPH (coupons), value converters, shadow property, global filter, concurrency token, `SaveChangesInterceptor`, compiled queries, `ExecuteUpdate/ExecuteDelete`, `FromSqlInterpolated`, DbContext pooling (Catalog), **migrations** per service | `Data/*Db.cs`, `Migrations/`, `Common/Persistence` |
| Dapper | CQRS read side with parameterised SQL, camelCase JSON mapping | `Catalog/Application/Products.cs`, `Order/Application/Queries.cs`, Inventory, Review |
| LINQ | `PredicateBuilder`, `Specification<T>`, `WhereIf`, `OrderByProperty`, `Batch` (yield), `LeftJoin`, `RunningTotal`, grouping in dashboards | `Common/Linq/LinqExtensions.cs` |
| Generics | `Result<T>`, `PagedList<T>`, `Repository<T>`, `Specification<T>`, `OutboxDispatcher<TContext>`, `AddEComMessaging<TContext>` | `Common`, `Messaging` |
| Collections | `ConcurrentDictionary` lock registry, `Dictionary` sort-column whitelist, `IReadOnlyList` DTOs | Inventory `StockService`, Catalog queries |
| Delegates & events | `Func<…>` total-computation pipeline; `StockLevelChanged`, `ItemAdded` events | Cart `CartService`, Inventory `StockService` |
| async/await | all I/O async with `CancellationToken`; `Task.WhenAll` in aggregation | everywhere; gateway `Aggregator.cs` |
| ASP.NET Core Identity | `ApplicationUser`, roles, lockout, password policy | `Identity/Data`, `AccountController` |
| JWT | RS256 access tokens, JWKS discovery, claims `sub/name/email/role`, audience `ecom-api` | `Identity/Program.cs`, `Common/Web/ServiceDefaults.cs` |
| OAuth2 / OIDC | **OpenIddict 5**: password, refresh_token, client_credentials (tested), authorization_code + PKCE (implemented, untested); `/connect/token`, `/connect/authorize`, `/connect/userinfo`, discovery | `Identity/Controllers/OAuthController.cs` |
| MySQL, DB per service | 10 databases `ecom_*` | `docs/*Database_Guide.md` |
| RabbitMQ | commands/replies (saga), retry + DLQ, publisher confirms | `Messaging/Rabbit.cs` |
| Kafka | event streaming, manual commit, DLT, auto-created topics | `Messaging/Kafka.cs` |
| Redis | cart, lock, idempotency, L2 cache, pub/sub, token blacklist | `Cart`, `Common/Caching`, gateway |
| IMemoryCache | L1 of the two-level cache | `Common/Caching` |
| Polly / resilience | HTTP: timeout + retry (jitter) + breaker; Payment gateway Polly v8 pipeline | `Common/Http/ServiceClients.cs`, `Payment/Application` |
| YARP | gateway routes, load-balancing-ready clusters | `ApiGateway/appsettings.json` |
| MediatR + FluentValidation + Mapster | CQRS pipeline, validators, DTO mapping | Catalog, Order |
| Serilog | structured logs with correlation id | `Common/Web/ServiceDefaults.cs` |
| Health checks | `/health` per service | start scripts wait on it |
| xUnit | 76 unit + 5 integration tests (`WebApplicationFactory`) | `tests/ECom.Tests.Unit`, `tests/ECom.Integration.Tests` |
| NUnit | 16 tests on Common (Result, PagedList, LINQ) | `tests/ECom.Common.Tests.NUnit` |
| Docker | Redis/RabbitMQ/Kafka only | `infra/docker-compose.yml` |

**Not implemented / simplified (honest list):** Google/external login is a documented, disabled stub; email/SMS channels write to the notification table + log (no real SMTP/SMS provider); the payment "gateways" are simulators; image upload stores files on local disk (`uploads/`); there are no Dockerfiles or Kubernetes manifests for the services themselves; `Directory.Packages.props` pins versions but no vulnerability audit was run.
