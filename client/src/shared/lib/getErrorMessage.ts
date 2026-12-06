import type { SerializedError } from '@reduxjs/toolkit';
import { ClientError } from 'graphql-request';

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isSerializedError(error: unknown): error is SerializedError {
    if (!isRecord(error)) {
        return false;
    }

    return (
        typeof error.message === 'string' ||
        typeof error.name === 'string' ||
        typeof error.stack === 'string' ||
        typeof error.code === 'string'
    );
}

function formatIssues(value: unknown): string | undefined {
    if (!Array.isArray(value)) {
        return undefined;
    }

    const messages = value.flatMap((issue) => {
        if (
            !isRecord(issue) ||
            typeof issue.path !== 'string' ||
            typeof issue.message !== 'string'
        ) {
            return [];
        }

        return [`${issue.path}: ${issue.message}`];
    });

    return messages.length > 0 ? messages.join('; ') : undefined;
}

interface GraphQLClientErrorLike {
    message: string;
    response: {
        errors?: unknown[];
    };
}

function isGraphQLClientErrorLike(
    error: unknown,
): error is GraphQLClientErrorLike {
    return (
        isRecord(error) &&
        typeof error.message === 'string' &&
        isRecord(error.response) &&
        Array.isArray(error.response.errors)
    );
}

function getClientErrorMessage(error: GraphQLClientErrorLike): string {
    const errors = error.response.errors ?? [];
    const badInputError = errors.find(
        (graphqlError) =>
            isRecord(graphqlError) &&
            isRecord(graphqlError.extensions) &&
            graphqlError.extensions.code === 'BAD_USER_INPUT',
    );

    if (badInputError !== undefined) {
        const issuesMessage =
            isRecord(badInputError) && isRecord(badInputError.extensions)
                ? formatIssues(badInputError.extensions.issues)
                : undefined;

        if (issuesMessage !== undefined) {
            return issuesMessage;
        }
    }

    const firstError = errors.find(
        (graphqlError) =>
            isRecord(graphqlError) && typeof graphqlError.message === 'string',
    );
    return isRecord(firstError) && typeof firstError.message === 'string'
        ? firstError.message
        : error.message;
}

export function getErrorMessage(error: unknown): string {
    if (error instanceof ClientError || isGraphQLClientErrorLike(error)) {
        return getClientErrorMessage(error);
    }

    if (error instanceof Error) {
        return error.message || 'An unexpected error occurred.';
    }

    if (isSerializedError(error)) {
        return (
            error.message ||
            error.name ||
            error.code ||
            'An unexpected error occurred.'
        );
    }

    if (typeof error === 'string' && error.length > 0) {
        return error;
    }

    return 'An unexpected error occurred.';
}
