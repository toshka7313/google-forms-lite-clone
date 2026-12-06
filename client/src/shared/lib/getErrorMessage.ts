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

function getClientErrorMessage(error: ClientError): string {
    const errors = error.response.errors;
    const badInputError = errors?.find(
        (graphqlError) => graphqlError.extensions.code === 'BAD_USER_INPUT',
    );

    if (badInputError !== undefined) {
        const issuesMessage = formatIssues(badInputError.extensions.issues);

        if (issuesMessage !== undefined) {
            return issuesMessage;
        }
    }

    return errors?.[0]?.message ?? error.message;
}

export function getErrorMessage(error: unknown): string {
    if (error instanceof ClientError) {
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
