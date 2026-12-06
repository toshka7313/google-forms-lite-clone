import { GraphQLError } from 'graphql';
import { ClientError } from 'graphql-request';
import { describe, expect, it } from 'vitest';
import { getErrorMessage } from './getErrorMessage';

describe('getErrorMessage', () => {
    it('prefers BAD_USER_INPUT issues from GraphQL errors', () => {
        const error = new ClientError(
            {
                status: 400,
                errors: [
                    new GraphQLError('Validation failed.', {
                        extensions: {
                            code: 'BAD_USER_INPUT',
                            issues: [
                                {
                                    path: 'title',
                                    message: 'Title is required.',
                                },
                                {
                                    path: 'questions[0].title',
                                    message: 'Question title is required.',
                                },
                            ],
                        },
                    }),
                ],
            },
            { query: 'mutation CreateForm' },
        );

        expect(getErrorMessage(error)).toBe(
            'title: Title is required.; questions[0].title: Question title is required.',
        );
    });

    it('returns GraphQL messages when there are no validation issues', () => {
        const error = new ClientError(
            {
                status: 404,
                errors: [new GraphQLError('Form was not found.')],
            },
            { query: 'query Form' },
        );

        expect(getErrorMessage(error)).toBe('Form was not found.');
    });

    it('returns network error messages', () => {
        expect(getErrorMessage(new TypeError('Failed to fetch'))).toBe(
            'Failed to fetch',
        );
    });

    it('returns serialized RTK error messages', () => {
        expect(
            getErrorMessage({
                name: 'Rejected',
                message: 'The request was rejected.',
            }),
        ).toBe('The request was rejected.');
    });

    it('uses a readable fallback for unknown values', () => {
        expect(getErrorMessage({ reason: 'unknown' })).toBe(
            'An unexpected error occurred.',
        );
    });
});
