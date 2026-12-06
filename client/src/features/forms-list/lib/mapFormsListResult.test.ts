import { describe, expect, it, vi } from 'vitest';
import { mapFormsListResult } from './mapFormsListResult';

const refetch = vi.fn();

describe('mapFormsListResult', () => {
    it('maps an in-flight query to loading', () => {
        expect(
            mapFormsListResult({
                data: undefined,
                error: undefined,
                isError: false,
                isLoading: true,
                refetch,
            }),
        ).toEqual({ status: 'loading', refetch });
    });

    it('maps a failed query to an error with a readable message', () => {
        expect(
            mapFormsListResult({
                data: undefined,
                error: new Error('Server unavailable'),
                isError: true,
                isLoading: false,
                refetch,
            }),
        ).toEqual({
            status: 'error',
            message: 'Server unavailable',
            refetch,
        });
    });

    it('maps an empty result to empty', () => {
        expect(
            mapFormsListResult({
                data: { forms: [] },
                error: undefined,
                isError: false,
                isLoading: false,
                refetch,
            }),
        ).toEqual({ status: 'empty', refetch });
    });

    it('retains the forms from a successful result', () => {
        const forms = [
            {
                id: 'form-1',
                title: 'Feedback',
                description: null,
                createdAt: '2025-06-05T00:00:00.000Z',
                questions: [{ id: 'question-1' }],
            },
        ];

        expect(
            mapFormsListResult({
                data: { forms },
                error: undefined,
                isError: false,
                isLoading: false,
                refetch,
            }),
        ).toEqual({ status: 'ready', forms, refetch });
    });
});
