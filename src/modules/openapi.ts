export const openApiSpec = {
  openapi: "3.1.0",
  info: {
    title: "Pakct Backend API",
    version: "0.1.0",
    description: "REST API for pact coordination, submissions, indexing, escrow monitoring, and settlement synchronization."
  },
  paths: {
    "/health/live": { get: { summary: "Liveness probe" } },
    "/health/ready": { get: { summary: "Readiness probe" } },
    "/api/v1/pacts": {
      get: { summary: "List pacts" },
      post: { summary: "Create off-chain pact metadata" }
    },
    "/api/v1/pacts/{id}": { get: { summary: "Fetch pact details" } },
    "/api/v1/pacts/{id}/metadata": { patch: { summary: "Update off-chain metadata" } },
    "/api/v1/pacts/{id}/settlements": { get: { summary: "Fetch pact settlement history" } },
    "/api/v1/pacts/{pactId}/submissions": {
      get: { summary: "List pact submissions" },
      post: { summary: "Create pact submission" }
    },
    "/api/v1/indexing/status": { get: { summary: "Fetch indexer cursor status" } },
    "/api/v1/indexing/run": { post: { summary: "Run one event indexing pass" } },
    "/api/v1/escrow/states": { get: { summary: "List escrow states" } },
    "/api/v1/escrow/monitor": { post: { summary: "Run one escrow monitoring pass" } },
    "/api/v1/settlements": { get: { summary: "List settlements" } },
    "/api/v1/settlements/sync": { post: { summary: "Run one settlement synchronization pass" } }
  }
};
