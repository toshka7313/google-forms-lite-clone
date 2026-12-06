import { GraphQLError } from 'graphql';
import type { ValidationIssue } from '@forms/shared';

export function badUserInput(issues: readonly ValidationIssue[]): GraphQLError {
    const message = issues
        .map((issue) => `${issue.path}: ${issue.message}`)
        .join('; ');

    return new GraphQLError(message, {
        extensions: {
            code: 'BAD_USER_INPUT',
            issues,
        },
    });
}

export function notFound(message: string): GraphQLError {
    return new GraphQLError(message, {
        extensions: {
            code: 'NOT_FOUND',
        },
    });
}
