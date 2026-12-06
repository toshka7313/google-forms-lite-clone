import { readFileSync } from 'node:fs';
import { createSchema, createYoga, maskError } from 'graphql-yoga';
import { createServices, type AppDependencies } from './services.js';
import type { GraphQLContext } from '../graphql/context.js';
import { resolvers } from '../graphql/resolvers/index.js';

function isExpectedClientError(error: unknown): error is Error & {
    extensions: { code: 'BAD_USER_INPUT' | 'NOT_FOUND' };
} {
    if (!(error instanceof Error) || !('extensions' in error)) {
        return false;
    }

    const extensions = error.extensions;
    if (
        typeof extensions !== 'object' ||
        extensions === null ||
        Array.isArray(extensions) ||
        !('code' in extensions)
    ) {
        return false;
    }

    return (
        extensions.code === 'BAD_USER_INPUT' || extensions.code === 'NOT_FOUND'
    );
}

const typeDefs = readFileSync(
    new URL('../../../packages/shared/src/schema.graphql', import.meta.url),
    'utf8',
);

export function createApp(dependencies: AppDependencies = {}) {
    const services = createServices(dependencies);
    const schema = createSchema({
        typeDefs,
        resolvers,
    });

    return createYoga<GraphQLContext>({
        schema,
        graphqlEndpoint: '/graphql',
        graphiql: true,
        context: () => ({ services }),
        maskedErrors: {
            maskError(error, message, isDev) {
                if (isExpectedClientError(error)) {
                    return error;
                }

                return maskError(error, message, isDev);
            },
        },
    });
}
