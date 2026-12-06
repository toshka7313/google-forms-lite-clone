# Architecture decisions

- **pnpm workspaces:** Keep the client, server, and shared contract in one small monorepo without adding an orchestration layer.
- **Schema-first GraphQL:** `packages/shared/src/schema.graphql` is the readable contract; generated types and operations follow it.
- **Generated enum representation:** Use TypeScript string-union types rather than runtime enums to avoid unnecessary generated JavaScript.
- **Node compatibility:** Use the latest GraphQL Code Generator and GraphQL majors compatible with the declared Node 20 floor; their newer majors require Node 22.
- **DateTime mapping:** Represent the custom scalar as an ISO-8601 string at the TypeScript boundary.
- **Answer representation:** Store each answer as `values: [String!]!` so all question kinds use the same schema shape; validation distinguishes their rules.
- **Nullability:** Keep lists and their items non-null, and generate IDs and timestamps on the server; a missing `form(id)` remains nullable as required by the task.
- **Generated client API:** Inject generated RTK Query hooks into a small `graphql-request` base API, matching RTK Query's documented GraphQL codegen integration.
- **Server and validation:** Use GraphQL Yoga with per-app in-memory repositories; keep validation pure in `@forms/shared` so server services and client UX use the same rules.
