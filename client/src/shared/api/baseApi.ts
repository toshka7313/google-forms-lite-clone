import type { BaseQueryFn } from '@reduxjs/toolkit/query';
import { createApi } from '@reduxjs/toolkit/query/react';
import { graphqlRequestBaseQuery } from '@rtk-query/graphql-request-base-query';
import type { DocumentNode } from 'graphql';
import { getErrorMessage } from '../lib/getErrorMessage';

const graphqlBaseQuery = graphqlRequestBaseQuery({
    url:
        typeof window === 'undefined'
            ? '/graphql'
            : new URL('/graphql', window.location.origin).toString(),
    customErrors: (error) => ({
        name: error.name,
        message: getErrorMessage(error),
        stack: error.stack,
    }),
});

interface GraphQLRequestArgs {
    document:
        | string
        | DocumentNode
        | { readonly toString: () => string };
    variables?: Record<string, unknown> | void;
}

type GraphQLRequestError = NonNullable<
    Awaited<ReturnType<typeof graphqlBaseQuery>>['error']
>;

const normalizedBaseQuery: BaseQueryFn<
    GraphQLRequestArgs,
    unknown,
    GraphQLRequestError
> = (args, api, extraOptions) => {
    const document =
        typeof args.document === 'string'
            ? args.document
            : 'kind' in args.document
              ? args.document
              : args.document.toString();

    return graphqlBaseQuery(
        { document, variables: args.variables },
        api,
        extraOptions,
    );
};

export const api = createApi({
    baseQuery: normalizedBaseQuery,
    endpoints: () => ({}),
});
