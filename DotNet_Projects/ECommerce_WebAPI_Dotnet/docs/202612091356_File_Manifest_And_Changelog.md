# File manifest and changelog

## Changelog

| Date | Change |
|---|---|
| 2026-12-09 | Initial build of the whole system: 10 microservices + YARP gateway, shared building blocks, per-service EF Core migrations and seeders, outbox/inbox messaging over RabbitMQ and Kafka, Redis uses, saga + return saga, 107 REST operations, scripts, tests, backups, documentation. |
| 2026-12-09 | Verification pass: live e2e (131 checks) drove fixes for Identity self-validation, Dapper DTO mapping, soft-delete of owned types, rating aggregate persistence, ResponseCaching of deleted products, cart snapshot unique-index collision, start/stop script hardening (see *Testing guide* §6). |
| 2026-12-09 | Added xUnit unit (76) + integration (5) and NUnit (16) tests, chaos script, infra verification script, Kafka TOOLS listener in compose, database backups with verified restore. |


## Statistics

* Hand-written C# (excluding migrations, bin/obj): **111 files, 6565 lines**
* Files listed below: 213 (excluding bin/, obj/, logs/, .run/, keys/, uploads/, database-backups/)


## Manifest


### (root) (6 files)

- `.env.example`
- `.env.local`
- `.gitignore`
- `Directory.Build.props`
- `Directory.Packages.props`
- `ECommerce_WebAPI_Dotnet.sln`

### docs (10 files)

- `docs/202612091356_Architecture.md`
- `docs/202612091356_Authentication_And_Authorization_Guide.md`
- `docs/202612091356_Database_Guide.md`
- `docs/202612091356_ECommerce_API_Reference.md`
- `docs/202612091356_Gotchas_And_Troubleshooting.md`
- `docs/202612091356_Messaging_Guide.md`
- `docs/202612091356_Patterns_And_SOLID_Map.md`
- `docs/202612091356_Run_From_Scratch_New_Machine.md`
- `docs/202612091356_Technology_Map.md`
- `docs/202612091356_Testing_Guide.md`

### infra (1 files)

- `infra/docker-compose.yml`

### scripts (16 files)

- `scripts/_common.sh`
- `scripts/add-migrations.sh`
- `scripts/backup-databases.sh`
- `scripts/chaos-circuit-breaker.sh`
- `scripts/e2e-smoke.py`
- `scripts/init-databases.sh`
- `scripts/new-service.py`
- `scripts/restart-service.sh`
- `scripts/restore-databases.sh`
- `scripts/run-tests.sh`
- `scripts/setup-prereqs.sh`
- `scripts/start-all.sh`
- `scripts/start-infra.sh`
- `scripts/stop-all.sh`
- `scripts/stop-infra.sh`
- `scripts/verify-infra.sh`

### src/ApiGateway (6 files)

- `src/ApiGateway/ECom.Gateway.Api/Aggregator.cs`
- `src/ApiGateway/ECom.Gateway.Api/ECom.Gateway.Api.csproj`
- `src/ApiGateway/ECom.Gateway.Api/Program.cs`
- `src/ApiGateway/ECom.Gateway.Api/Properties/launchSettings.json`
- `src/ApiGateway/ECom.Gateway.Api/RevokedTokenMiddleware.cs`
- `src/ApiGateway/ECom.Gateway.Api/appsettings.json`

### src/BuildingBlocks (26 files)

- `src/BuildingBlocks/ECom.Common/Caching/Caching.cs`
- `src/BuildingBlocks/ECom.Common/Cqrs/Behaviors.cs`
- `src/BuildingBlocks/ECom.Common/Domain/Entity.cs`
- `src/BuildingBlocks/ECom.Common/ECom.Common.csproj`
- `src/BuildingBlocks/ECom.Common/Http/ServiceClients.cs`
- `src/BuildingBlocks/ECom.Common/Linq/LinqExtensions.cs`
- `src/BuildingBlocks/ECom.Common/Persistence/AuditSaveChangesInterceptor.cs`
- `src/BuildingBlocks/ECom.Common/Persistence/DbSupport.cs`
- `src/BuildingBlocks/ECom.Common/Persistence/Migrations.cs`
- `src/BuildingBlocks/ECom.Common/Persistence/Repository.cs`
- `src/BuildingBlocks/ECom.Common/Results/Exceptions.cs`
- `src/BuildingBlocks/ECom.Common/Results/PagedList.cs`
- `src/BuildingBlocks/ECom.Common/Results/Result.cs`
- `src/BuildingBlocks/ECom.Common/Security/CurrentUser.cs`
- `src/BuildingBlocks/ECom.Common/Web/CorrelationContext.cs`
- `src/BuildingBlocks/ECom.Common/Web/Middleware.cs`
- `src/BuildingBlocks/ECom.Common/Web/ServiceDefaults.cs`
- `src/BuildingBlocks/ECom.Contracts/ECom.Contracts.csproj`
- `src/BuildingBlocks/ECom.Contracts/Messages.cs`
- `src/BuildingBlocks/ECom.Messaging/Dispatcher.cs`
- `src/BuildingBlocks/ECom.Messaging/ECom.Messaging.csproj`
- `src/BuildingBlocks/ECom.Messaging/Handlers.cs`
- `src/BuildingBlocks/ECom.Messaging/Kafka.cs`
- `src/BuildingBlocks/ECom.Messaging/Outbox.cs`
- `src/BuildingBlocks/ECom.Messaging/Rabbit.cs`
- `src/BuildingBlocks/ECom.Messaging/Registration.cs`

### src/Services/Cart (13 files)

- `src/Services/Cart/ECom.Cart.Api/Application/CartService.cs`
- `src/Services/Cart/ECom.Cart.Api/Application/CartStore.cs`
- `src/Services/Cart/ECom.Cart.Api/Controllers/CartController.cs`
- `src/Services/Cart/ECom.Cart.Api/Data/CartDb.cs`
- `src/Services/Cart/ECom.Cart.Api/Domain/CartModels.cs`
- `src/Services/Cart/ECom.Cart.Api/ECom.Cart.Api.csproj`
- `src/Services/Cart/ECom.Cart.Api/Messaging/OrderPlacedHandler.cs`
- `src/Services/Cart/ECom.Cart.Api/Migrations/20261209073950_InitialCreate.Designer.cs`
- `src/Services/Cart/ECom.Cart.Api/Migrations/20261209073950_InitialCreate.cs`
- `src/Services/Cart/ECom.Cart.Api/Migrations/CartDbModelSnapshot.cs`
- `src/Services/Cart/ECom.Cart.Api/Program.cs`
- `src/Services/Cart/ECom.Cart.Api/Properties/launchSettings.json`
- `src/Services/Cart/ECom.Cart.Api/appsettings.json`

### src/Services/Catalog (22 files)

- `src/Services/Catalog/ECom.Catalog.Api/Application/Coupons.cs`
- `src/Services/Catalog/ECom.Catalog.Api/Application/Dtos.cs`
- `src/Services/Catalog/ECom.Catalog.Api/Application/Infrastructure.cs`
- `src/Services/Catalog/ECom.Catalog.Api/Application/Pricing.cs`
- `src/Services/Catalog/ECom.Catalog.Api/Application/Products.cs`
- `src/Services/Catalog/ECom.Catalog.Api/Application/Taxonomy.cs`
- `src/Services/Catalog/ECom.Catalog.Api/Controllers/CouponsController.cs`
- `src/Services/Catalog/ECom.Catalog.Api/Controllers/ProductsController.cs`
- `src/Services/Catalog/ECom.Catalog.Api/Controllers/StatsController.cs`
- `src/Services/Catalog/ECom.Catalog.Api/Controllers/TaxonomyController.cs`
- `src/Services/Catalog/ECom.Catalog.Api/Data/CatalogDb.cs`
- `src/Services/Catalog/ECom.Catalog.Api/Data/CatalogSeeder.cs`
- `src/Services/Catalog/ECom.Catalog.Api/Domain/Coupons.cs`
- `src/Services/Catalog/ECom.Catalog.Api/Domain/Entities.cs`
- `src/Services/Catalog/ECom.Catalog.Api/ECom.Catalog.Api.csproj`
- `src/Services/Catalog/ECom.Catalog.Api/Messaging/Handlers.cs`
- `src/Services/Catalog/ECom.Catalog.Api/Migrations/20261209072913_InitialCreate.Designer.cs`
- `src/Services/Catalog/ECom.Catalog.Api/Migrations/20261209072913_InitialCreate.cs`
- `src/Services/Catalog/ECom.Catalog.Api/Migrations/CatalogDbModelSnapshot.cs`
- `src/Services/Catalog/ECom.Catalog.Api/Program.cs`
- `src/Services/Catalog/ECom.Catalog.Api/Properties/launchSettings.json`
- `src/Services/Catalog/ECom.Catalog.Api/appsettings.json`

### src/Services/Customer (12 files)

- `src/Services/Customer/ECom.Customer.Api/Clients/ProductClient.cs`
- `src/Services/Customer/ECom.Customer.Api/Controllers/CustomersController.cs`
- `src/Services/Customer/ECom.Customer.Api/Data/CustomerDb.cs`
- `src/Services/Customer/ECom.Customer.Api/Domain/Entities.cs`
- `src/Services/Customer/ECom.Customer.Api/ECom.Customer.Api.csproj`
- `src/Services/Customer/ECom.Customer.Api/Messaging/UserRegisteredHandler.cs`
- `src/Services/Customer/ECom.Customer.Api/Migrations/20261209073940_InitialCreate.Designer.cs`
- `src/Services/Customer/ECom.Customer.Api/Migrations/20261209073940_InitialCreate.cs`
- `src/Services/Customer/ECom.Customer.Api/Migrations/CustomerDbModelSnapshot.cs`
- `src/Services/Customer/ECom.Customer.Api/Program.cs`
- `src/Services/Customer/ECom.Customer.Api/Properties/launchSettings.json`
- `src/Services/Customer/ECom.Customer.Api/appsettings.json`

### src/Services/Identity (14 files)

- `src/Services/Identity/ECom.Identity.Api/Controllers/AccountController.cs`
- `src/Services/Identity/ECom.Identity.Api/Controllers/AdminUsersController.cs`
- `src/Services/Identity/ECom.Identity.Api/Controllers/AuthController.cs`
- `src/Services/Identity/ECom.Identity.Api/Controllers/OAuthController.cs`
- `src/Services/Identity/ECom.Identity.Api/Data/IdentityDb.cs`
- `src/Services/Identity/ECom.Identity.Api/ECom.Identity.Api.csproj`
- `src/Services/Identity/ECom.Identity.Api/Migrations/20261209072308_InitialCreate.Designer.cs`
- `src/Services/Identity/ECom.Identity.Api/Migrations/20261209072308_InitialCreate.cs`
- `src/Services/Identity/ECom.Identity.Api/Migrations/IdentityDbModelSnapshot.cs`
- `src/Services/Identity/ECom.Identity.Api/Program.cs`
- `src/Services/Identity/ECom.Identity.Api/Properties/launchSettings.json`
- `src/Services/Identity/ECom.Identity.Api/Services/IdentitySeeder.cs`
- `src/Services/Identity/ECom.Identity.Api/Services/TokenPrincipalFactory.cs`
- `src/Services/Identity/ECom.Identity.Api/appsettings.json`

### src/Services/Inventory (12 files)

- `src/Services/Inventory/ECom.Inventory.Api/Application/StockService.cs`
- `src/Services/Inventory/ECom.Inventory.Api/Controllers/InventoryController.cs`
- `src/Services/Inventory/ECom.Inventory.Api/Data/InventoryDb.cs`
- `src/Services/Inventory/ECom.Inventory.Api/Domain/Entities.cs`
- `src/Services/Inventory/ECom.Inventory.Api/ECom.Inventory.Api.csproj`
- `src/Services/Inventory/ECom.Inventory.Api/Messaging/Handlers.cs`
- `src/Services/Inventory/ECom.Inventory.Api/Migrations/20261209073945_InitialCreate.Designer.cs`
- `src/Services/Inventory/ECom.Inventory.Api/Migrations/20261209073945_InitialCreate.cs`
- `src/Services/Inventory/ECom.Inventory.Api/Migrations/InventoryDbModelSnapshot.cs`
- `src/Services/Inventory/ECom.Inventory.Api/Program.cs`
- `src/Services/Inventory/ECom.Inventory.Api/Properties/launchSettings.json`
- `src/Services/Inventory/ECom.Inventory.Api/appsettings.json`

### src/Services/Notification (12 files)

- `src/Services/Notification/ECom.Notification.Api/Application/Channels.cs`
- `src/Services/Notification/ECom.Notification.Api/Controllers/NotificationsController.cs`
- `src/Services/Notification/ECom.Notification.Api/Data/NotificationDb.cs`
- `src/Services/Notification/ECom.Notification.Api/Domain/Entities.cs`
- `src/Services/Notification/ECom.Notification.Api/ECom.Notification.Api.csproj`
- `src/Services/Notification/ECom.Notification.Api/Messaging/Handlers.cs`
- `src/Services/Notification/ECom.Notification.Api/Migrations/20261209074009_InitialCreate.Designer.cs`
- `src/Services/Notification/ECom.Notification.Api/Migrations/20261209074009_InitialCreate.cs`
- `src/Services/Notification/ECom.Notification.Api/Migrations/NotificationDbModelSnapshot.cs`
- `src/Services/Notification/ECom.Notification.Api/Program.cs`
- `src/Services/Notification/ECom.Notification.Api/Properties/launchSettings.json`
- `src/Services/Notification/ECom.Notification.Api/appsettings.json`

### src/Services/Order (18 files)

- `src/Services/Order/ECom.Order.Api/Application/Clients.cs`
- `src/Services/Order/ECom.Order.Api/Application/OrderCommands.cs`
- `src/Services/Order/ECom.Order.Api/Application/Queries.cs`
- `src/Services/Order/ECom.Order.Api/Application/ReturnCommands.cs`
- `src/Services/Order/ECom.Order.Api/Application/SagaOrchestrator.cs`
- `src/Services/Order/ECom.Order.Api/Background/SagaTimeoutService.cs`
- `src/Services/Order/ECom.Order.Api/Controllers/OrdersController.cs`
- `src/Services/Order/ECom.Order.Api/Data/OrderDb.cs`
- `src/Services/Order/ECom.Order.Api/Domain/Entities.cs`
- `src/Services/Order/ECom.Order.Api/Domain/Machines.cs`
- `src/Services/Order/ECom.Order.Api/ECom.Order.Api.csproj`
- `src/Services/Order/ECom.Order.Api/Messaging/Handlers.cs`
- `src/Services/Order/ECom.Order.Api/Migrations/20261209073955_InitialCreate.Designer.cs`
- `src/Services/Order/ECom.Order.Api/Migrations/20261209073955_InitialCreate.cs`
- `src/Services/Order/ECom.Order.Api/Migrations/OrderDbModelSnapshot.cs`
- `src/Services/Order/ECom.Order.Api/Program.cs`
- `src/Services/Order/ECom.Order.Api/Properties/launchSettings.json`
- `src/Services/Order/ECom.Order.Api/appsettings.json`

### src/Services/Payment (12 files)

- `src/Services/Payment/ECom.Payment.Api/Application/Providers.cs`
- `src/Services/Payment/ECom.Payment.Api/Controllers/PaymentsController.cs`
- `src/Services/Payment/ECom.Payment.Api/Data/PaymentDb.cs`
- `src/Services/Payment/ECom.Payment.Api/Domain/Entities.cs`
- `src/Services/Payment/ECom.Payment.Api/ECom.Payment.Api.csproj`
- `src/Services/Payment/ECom.Payment.Api/Messaging/Handlers.cs`
- `src/Services/Payment/ECom.Payment.Api/Migrations/20261209074000_InitialCreate.Designer.cs`
- `src/Services/Payment/ECom.Payment.Api/Migrations/20261209074000_InitialCreate.cs`
- `src/Services/Payment/ECom.Payment.Api/Migrations/PaymentDbModelSnapshot.cs`
- `src/Services/Payment/ECom.Payment.Api/Program.cs`
- `src/Services/Payment/ECom.Payment.Api/Properties/launchSettings.json`
- `src/Services/Payment/ECom.Payment.Api/appsettings.json`

### src/Services/Review (11 files)

- `src/Services/Review/ECom.Review.Api/Application/ReviewService.cs`
- `src/Services/Review/ECom.Review.Api/Data/ReviewDb.cs`
- `src/Services/Review/ECom.Review.Api/Domain/Entities.cs`
- `src/Services/Review/ECom.Review.Api/ECom.Review.Api.csproj`
- `src/Services/Review/ECom.Review.Api/Endpoints/ReviewEndpoints.cs`
- `src/Services/Review/ECom.Review.Api/Migrations/20261209074014_InitialCreate.Designer.cs`
- `src/Services/Review/ECom.Review.Api/Migrations/20261209074014_InitialCreate.cs`
- `src/Services/Review/ECom.Review.Api/Migrations/ReviewDbModelSnapshot.cs`
- `src/Services/Review/ECom.Review.Api/Program.cs`
- `src/Services/Review/ECom.Review.Api/Properties/launchSettings.json`
- `src/Services/Review/ECom.Review.Api/appsettings.json`

### src/Services/Shipping (12 files)

- `src/Services/Shipping/ECom.Shipping.Api/Application/Methods.cs`
- `src/Services/Shipping/ECom.Shipping.Api/Controllers/ShipmentsController.cs`
- `src/Services/Shipping/ECom.Shipping.Api/Data/ShippingDb.cs`
- `src/Services/Shipping/ECom.Shipping.Api/Domain/Entities.cs`
- `src/Services/Shipping/ECom.Shipping.Api/ECom.Shipping.Api.csproj`
- `src/Services/Shipping/ECom.Shipping.Api/Messaging/CreateShipmentHandler.cs`
- `src/Services/Shipping/ECom.Shipping.Api/Migrations/20261209074005_InitialCreate.Designer.cs`
- `src/Services/Shipping/ECom.Shipping.Api/Migrations/20261209074005_InitialCreate.cs`
- `src/Services/Shipping/ECom.Shipping.Api/Migrations/ShippingDbModelSnapshot.cs`
- `src/Services/Shipping/ECom.Shipping.Api/Program.cs`
- `src/Services/Shipping/ECom.Shipping.Api/Properties/launchSettings.json`
- `src/Services/Shipping/ECom.Shipping.Api/appsettings.json`

### tests (10 files)

- `tests/ECom.Common.Tests.NUnit/CommonTests.cs`
- `tests/ECom.Common.Tests.NUnit/ECom.Common.Tests.NUnit.csproj`
- `tests/ECom.Integration.Tests/CatalogApiTests.cs`
- `tests/ECom.Integration.Tests/ECom.Integration.Tests.csproj`
- `tests/ECom.Tests.Unit/CartAndValidationTests.cs`
- `tests/ECom.Tests.Unit/ECom.Tests.Unit.csproj`
- `tests/ECom.Tests.Unit/MessagingAndCacheTests.cs`
- `tests/ECom.Tests.Unit/SagaMachineTests.cs`
- `tests/ECom.Tests.Unit/StockServiceTests.cs`
- `tests/ECom.Tests.Unit/StrategyAndFactoryTests.cs`

### database-backups/

- `00_create_databases_and_user.sql`, `99_restore_all.sh`, `README.md`, `schema/ecom_*.sql` (10), `data/ecom_*.sql` (10), `full-dump/ecom_*.sql` (10)


## Deviations from the brief (deliberate)

1. **One csproj per service** with `Domain/Application/Data/Messaging/Controllers` folders instead of a project per layer.
2. **Table names are not prefixed**; the `ecom_` prefix is on the database name (one DB per service gives the same isolation).
3. **Docker is used for Redis, RabbitMQ and Kafka** (user decision during the session); MySQL stays native. The services are not containerised.
4. **PowerShell scripts were not written**; Windows users run the `.sh` scripts in Git Bash/WSL (unverified).
5. External login, real e-mail/SMS and real payment gateways are stubs/simulators (see *Technology map*).



## Changelog: logging and ELK (2026-12-09)

Added
- `src/BuildingBlocks/ECom.Common/Logging/EComLogging.cs`: Serilog configuration (console + Elasticsearch daily index), enrichers (Service, Environment, MachineName, ThreadId, CorrelationId), `MaskingEnricher`, `EventOk`/`EventFail` helpers.
- `src/ApiGateway/ECom.Gateway.Api/ClientLogs.cs` and `POST /api/v1/client-logs` (anonymous, rate-limited, sanitised, Service="web-ui").
- `UserLogContextMiddleware` (UserId / UserRoles on log lines); configurable CORS (`Cors:*`).
- `infra/elk/docker-compose.yml`, `infra/elk/ecom-logs-template.json`, `infra/elk/kibana/build-dashboard.py`, `infra/elk/kibana/ecom-dashboard.ndjson`.
- `scripts/start-elk.sh`, `scripts/stop-elk.sh`, `scripts/kibana-import.sh`.
- `docs/202612091701_Logging_And_Kibana_Guide.md`, `docs/images/kibana-dashboard.png`, `docs/images/kibana-dashboard-full.png`.
- Packages: Serilog.Sinks.Elasticsearch 10.0.0, Serilog.Enrichers.Environment 3.0.1, Serilog.Enrichers.Thread 4.0.0.

Changed
- Explicit success/failure events for HTTP requests, exceptions, Kafka, RabbitMQ, outbox, inbox, saga, payment, inventory, shipping, HTTP-client retry/breaker and auth.
- Identity no longer logs e-mail confirmation or password-reset tokens.

Changed: `GET /api/v1/customers/me/wishlist` returns `[]` (not 404) while the customer profile is still being created.

Verified: solution builds, 76/76 unit tests, 131/131 e2e smoke with Elasticsearch up and with it stopped.
