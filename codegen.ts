import type { CodegenConfig } from '@graphql-codegen/cli';

const config: CodegenConfig = {
    schema: 'packages/shared/src/schema.graphql',
    documents: 'packages/shared/src/operations/**/*.graphql',
    hooks: {
        afterAllFileWrite: ['node scripts/remove-generated-rtk-casts.mjs'],
    },
    generates: {
        'packages/shared/src/generated/types.ts': {
            plugins: ['typescript'],
            config: {
                scalars: {
                    DateTime: 'string',
                },
                enumsAsTypes: true,
            },
        },
        'server/src/generated/resolvers.ts': {
            plugins: ['typescript', 'typescript-resolvers'],
            config: {
                contextType: '../graphql/context#GraphQLContext',
                enumsAsTypes: true,
                scalars: {
                    DateTime: 'string',
                },
                useTypeImports: true,
            },
        },
        'client/src/shared/api/generated.ts': {
            plugins: [
                'typescript-operations',
                {
                    'typescript-rtk-query': {
                        importBaseApiFrom: './baseApi',
                        exportHooks: true,
                    },
                },
            ],
            config: {
                scalars: {
                    DateTime: 'string',
                },
                useTypeImports: true,
            },
        },
    },
};

export default config;
