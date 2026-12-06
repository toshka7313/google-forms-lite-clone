import { GraphQLError } from 'graphql';
import { describe, expect, it } from 'vitest';
import { createRuntime } from '../../common/runtime.js';
import { InMemoryFormRepository } from './form.repository.js';
import { createFormService } from './form.service.js';

function captureError(action: () => void): unknown {
    try {
        action();
    } catch (error: unknown) {
        return error;
    }
    throw new Error('Expected the service call to throw.');
}

describe('FormService', () => {
    it('validates, normalizes, assigns ids, and stores forms', () => {
        let nextId = 0;
        const repository = new InMemoryFormRepository();
        const service = createFormService(
            repository,
            createRuntime({
                idGenerator: () => `id-${++nextId}`,
                clock: () => new Date('2026-03-04T05:06:07.000Z'),
            }),
        );

        const created = service.createForm({
            title: '  Feedback  ',
            description: '  About the visit  ',
            questions: [
                {
                    type: 'MULTIPLE_CHOICE',
                    title: '  Rating  ',
                    required: true,
                    options: ['  Good  ', 'Bad'],
                },
            ],
        });

        expect(created).toEqual({
            id: 'id-1',
            title: 'Feedback',
            description: 'About the visit',
            questions: [
                {
                    id: 'id-2',
                    type: 'MULTIPLE_CHOICE',
                    title: 'Rating',
                    required: true,
                    options: ['Good', 'Bad'],
                },
            ],
            createdAt: '2026-03-04T05:06:07.000Z',
        });
        expect(service.getForm(created.id)).toEqual(created);
        expect(service.listForms()).toEqual([created]);
    });

    it('rejects invalid form input with BAD_USER_INPUT issues', () => {
        const service = createFormService(
            new InMemoryFormRepository(),
            createRuntime(),
        );

        const error = captureError(() =>
            service.createForm({
                title: 'Invalid',
                questions: [
                    {
                        type: 'CHECKBOX',
                        title: 'Pick one',
                        options: ['Only option'],
                    },
                ],
            }),
        );

        expect(error).toBeInstanceOf(GraphQLError);
        if (error instanceof GraphQLError) {
            expect(error.extensions.code).toBe('BAD_USER_INPUT');
            expect(error.extensions.issues).toEqual([
                expect.objectContaining({
                    path: 'questions[0].options',
                }),
            ]);
        }
    });
});
