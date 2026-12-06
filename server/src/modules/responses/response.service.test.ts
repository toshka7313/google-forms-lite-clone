import { GraphQLError } from 'graphql';
import { describe, expect, it } from 'vitest';
import { createRuntime } from '../../common/runtime.js';
import { InMemoryFormRepository } from '../forms/form.repository.js';
import { createFormService } from '../forms/form.service.js';
import { InMemoryResponseRepository } from './response.repository.js';
import { createResponseService } from './response.service.js';

describe('ResponseService', () => {
    it('validates and stores a response for an existing form', () => {
        let nextId = 0;
        const forms = new InMemoryFormRepository();
        const responses = new InMemoryResponseRepository();
        const runtime = createRuntime({
            idGenerator: () => `id-${++nextId}`,
            clock: () => new Date('2026-03-04T05:06:07.000Z'),
        });
        const form = createFormService(forms, runtime).createForm({
            title: 'Survey',
            questions: [
                {
                    type: 'TEXT',
                    title: 'Comment',
                    required: true,
                },
            ],
        });
        const question = form.questions[0];
        if (question === undefined) {
            throw new Error('The form question was not created.');
        }
        const service = createResponseService(forms, responses, runtime);

        const created = service.submitResponse(form.id, [
            {
                questionId: question.id,
                values: ['A comment'],
            },
        ]);

        expect(created).toEqual({
            id: 'id-3',
            formId: form.id,
            submittedAt: '2026-03-04T05:06:07.000Z',
            answers: [
                {
                    questionId: question.id,
                    values: ['A comment'],
                },
            ],
        });
        expect(service.listResponses(form.id)).toEqual([created]);
    });

    it('rejects responses for missing forms', () => {
        const forms = new InMemoryFormRepository();
        const service = createResponseService(
            forms,
            new InMemoryResponseRepository(),
            createRuntime(),
        );

        expect(() => service.listResponses('missing')).toThrowError(
            GraphQLError,
        );
        expect(() => service.submitResponse('missing', [])).toThrowError(
            GraphQLError,
        );
    });

    it('rejects answers that do not match the form question options', () => {
        const forms = new InMemoryFormRepository();
        const form = createFormService(forms, createRuntime()).createForm({
            title: 'Survey',
            questions: [
                {
                    type: 'MULTIPLE_CHOICE',
                    title: 'Rating',
                    required: true,
                    options: ['Good', 'Bad'],
                },
            ],
        });
        const question = form.questions[0];
        if (question === undefined) {
            throw new Error('The form question was not created.');
        }
        const service = createResponseService(
            forms,
            new InMemoryResponseRepository(),
            createRuntime(),
        );

        expect(() =>
            service.submitResponse(form.id, [
                { questionId: question.id, values: ['Unknown'] },
            ]),
        ).toThrowError(GraphQLError);
    });
});
