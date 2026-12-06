# Google Forms Lite

A small, full-stack Google Forms clone for creating forms, collecting responses, and reviewing submissions. The client is a React/TypeScript application; the server exposes a typed GraphQL API backed by in-memory storage.

## Prerequisites

- Node.js 20 or newer (`.nvmrc` selects Node 22).
- pnpm 10.34.9. With Corepack, activate the pinned version with:

    ```sh
    corepack enable
    corepack prepare pnpm@10.34.9 --activate
    ```

## Install and run

From the repository root:

```sh
pnpm install
pnpm dev
```

`pnpm dev` generates the GraphQL types and starts the client and server together. Open:

- Client: <http://localhost:5173>
- GraphQL API and GraphiQL: <http://localhost:4000/graphql>

To run the applications separately, use two terminals from the repository root:

```sh
pnpm dev:server
```

```sh
pnpm dev:client
```

The client proxies `/graphql` to the server on port 4000.

## GraphiQL examples

Open <http://localhost:4000/graphql>. List existing forms:

```graphql
query ListForms {
    forms {
        id
        title
        description
        createdAt
        questions {
            id
        }
    }
}
```

After copying a form ID from the first query, inspect its responses:

```graphql
query ResponsesForForm($formId: ID!) {
    responses(formId: $formId) {
        id
        formId
        submittedAt
        answers {
            questionId
            values
        }
    }
}
```

Variables:

```json
{
    "formId": "paste-a-form-id-here"
}
```

## Scripts

| Command              | Description                                                    |
| -------------------- | -------------------------------------------------------------- |
| `pnpm dev`           | Generate GraphQL types, then start client and server together. |
| `pnpm dev:client`    | Start the Vite development server.                             |
| `pnpm dev:server`    | Start the GraphQL Yoga development server.                     |
| `pnpm codegen`       | Generate shared, server, and client GraphQL types and hooks.   |
| `pnpm codegen:check` | Regenerate types and fail if committed generated files differ. |
| `pnpm typecheck`     | Type-check the root and all workspace packages.                |
| `pnpm lint`          | Run ESLint across the repository.                              |
| `pnpm test`          | Run all Vitest tests.                                          |
| `pnpm build`         | Build the client and type-check the server.                    |
| `pnpm verify`        | Run codegen, lint, typecheck, test, and build checks in order. |

## GraphQL code generation

The schema in `packages/shared/src/schema.graphql` is the contract for the application. Client operations live in `packages/shared/src/operations`. After changing either, run `pnpm codegen` and commit the updated generated files:

- `packages/shared/src/generated/types.ts`
- `server/src/generated/resolvers.ts`
- `client/src/shared/api/generated.ts`

`pnpm dev`, `pnpm test`, and `pnpm typecheck` run code generation through their lifecycle scripts. Use `pnpm codegen:check` in CI or before submitting changes to confirm the committed output is current.

## Project structure

```text
client/                       React app, pages, feature slices and RTK Query
server/                       GraphQL Yoga API and in-memory services
packages/shared/              GraphQL schema, operations and validation
docs/ARCHITECTURE.md          Architecture decisions and trade-offs
codegen.ts                    GraphQL Code Generator configuration
```

## Tests

Run the complete test suite with:

```sh
pnpm test
```

Tests cover shared validation, server services and GraphQL operations, client reducers and pure view-model/services, and client flows using Testing Library and MSW.

## Limitations

- Forms and responses are stored in memory and are lost when the server restarts.
- The application has no authentication or authorization.
- Choice options are represented by strings rather than stable option IDs.
