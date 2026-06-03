# Pakct Backend

Pakct Backend is the coordination, indexing, escrow monitoring, settlement synchronization, and API layer around the Pakct Soroban contracts.

The backend does not replace on-chain truth. Pact state, escrow release, refunds, and disputes are synchronized from Stellar/Soroban events, while off-chain records make the protocol easier to query, monitor, and build on.

## Architecture

```text
src/
  modules/        REST-facing bounded contexts
  events/         event normalization and idempotent processing
  infrastructure/ Redis, queues, Stellar/Soroban clients
  database/       Prisma client lifecycle
  workers/        scheduled background processes
  middleware/     validation, idempotency, rate limiting, errors
  config/         strict environment parsing
```

Core modules:

- `pact`: metadata, participants, activity, settlement history
- `submissions`: IPFS/proof submissions and milestone references
- `indexing`: resumable Soroban event indexing
- `escrow`: locked balance and expiry monitoring
- `settlement`: payout/refund synchronization
- `health`: liveness/readiness checks

## Quickstart

```bash
npm install
cp .env.example .env
npm run prisma:generate
npm run prisma:migrate
npm run dev
```

API base URL:

```text
http://localhost:4000/api/v1
```

OpenAPI-ready route:

```text
GET /api/v1/openapi.json
```

Health checks:

```text
GET /health/live
GET /health/ready
```

## Docker

```bash
cp .env.example .env
docker compose up --build
```

The compose file starts PostgreSQL, Redis, the API, and long-running workers.

## Database

Prisma models cover:

- users and participant roles
- pacts and milestones
- submissions
- settlements
- indexed contract events
- indexer cursors
- escrow states
- disputes

Run migrations with:

```bash
npm run prisma:migrate
```

## Workers

Workers can run independently:

```bash
npm run worker:indexer
npm run worker:escrow
npm run worker:settlement
npm run worker:expired-pacts
```

The indexer persists cursors, normalizes Soroban events, and stores every event with an idempotency key. Event processing updates local read models only after the event is observed on-chain.

## REST API

Main routes:

- `POST /api/v1/pacts`
- `GET /api/v1/pacts`
- `GET /api/v1/pacts/:id`
- `PATCH /api/v1/pacts/:id/metadata`
- `GET /api/v1/pacts/:id/settlements`
- `GET /api/v1/pacts/participants/:walletAddress/activity`
- `POST /api/v1/pacts/:pactId/submissions`
- `GET /api/v1/indexing/status`
- `POST /api/v1/indexing/run`
- `POST /api/v1/escrow/monitor`
- `POST /api/v1/settlements/sync`

Mutating routes support `Idempotency-Key` headers to reduce accidental replay.

## Testing

```bash
npm test
```

The test setup includes unit coverage for event normalization, API coverage for health endpoints, and worker wiring tests. Add database-backed tests with a disposable Postgres database and Prisma migrations.
