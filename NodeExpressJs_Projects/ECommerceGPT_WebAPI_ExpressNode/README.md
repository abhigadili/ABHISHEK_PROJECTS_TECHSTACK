# ECommerce GPT - Web API (Node.js + Express 5 modular monolith)

Production-style e-commerce backend: catalogue, inventory, cart, wishlist, orders (seller-split), payments, shipping, coupons, GST, reviews, returns/refunds, analytics, RBAC, notifications, PDF invoices, search, CMS, audit. 13 MySQL databases (one per module), Redis, RabbitMQ, Kafka, Socket.IO. ~250 documented endpoints, Swagger at `/docs`.

## Quick start
```bash
npm install
cp .env.example .env            # set MYSQL_USER / MYSQL_PASSWORD and the change-me secrets
scripts/infra.sh up             # Redis, RabbitMQ, Kafka containers (Docker)
npm run db:setup                # create 13 DBs, migrate, seed demo data
scripts/start.sh                # http://localhost:24080  (docs: /docs, demo: /static/tracking.html)
```
Demo logins (password `Demo@12345`): admin@ / manager@ / seller1@ / seller2@ecommerce-gpt.local, alice@ / bob@example.com.

## Documentation (`docs/`)
1. Run from scratch 2. Architecture & design patterns 3. Node core features map 4. Express features map 5. Business modules 6. Database 7. Security 8. Integrations 9. Deployment (PM2/Nginx/Docker) 10. API reference (+ Postman collection) 11. Gotchas & troubleshooting 12. File manifest & changelog.

No automated test suite is shipped by design; behaviour was verified with a live end-to-end script (226 checks) against the running stack.
