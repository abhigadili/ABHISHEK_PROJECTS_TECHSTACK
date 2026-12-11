# ECommerce_WebAPI_Dotnet

.NET 8 e-commerce backend: 10 microservices + YARP gateway; MySQL (database per service), Redis, RabbitMQ, Kafka; saga, CQRS, outbox/inbox, OpenIddict OAuth2/OIDC.

**Start here:** `docs/*_Run_From_Scratch_New_Machine.md` (new laptop checklist). Quick start once prerequisites are installed and `.env.local` exists:

```bash
scripts/start-infra.sh && scripts/start-all.sh      # gateway on http://localhost:26080/swagger
python3 scripts/e2e-smoke.py && scripts/run-tests.sh
```

Login: `abhig` / `Pass@123` (Admin). Docs index: `docs/` (architecture, technology map, patterns/SOLID, auth, messaging, database, API reference, testing, manifest/changelog, gotchas).

## Logging and Kibana (ELK)

Structured Serilog logs from every service, plus browser logs via `POST /api/v1/client-logs`, go to Elasticsearch (`ecom-logs-yyyy.MM.dd`, :29200) and the **E-Commerce Operations** dashboard in Kibana (:25601).

```bash
scripts/start-elk.sh   # Docker: Elasticsearch + Kibana + dashboard import
scripts/stop-elk.sh    # stop (services keep running; logs stay in logs/*.log)
```

Details: `docs/202612091701_Logging_And_Kibana_Guide.md`.
