import { describe, expect, it } from 'vitest';
import type { FormQuery, ResponsesQuery } from '../../../shared/api/generated';
import { buildResponseViews } from './buildResponseViews';

const form: NonNullable<FormQuery['form']> = {
    id: 'form-1',
    title: 'Feedback',
    description: null,
    createdAt: '2026-12-06T00:00:00.000Z',
    questions: [
        {
            id: 'text-id',
            type: 'TEXT',
            title: 'Comment',
            required: false,
            options: [],
        },
        {
            id: 'date-id',
            type: 'DATE',
            title: 'Visit date',
            required: false,
            options: [],
        },
        {
            id: 'checkbox-id',
            type: 'CHECKBOX',
            title: 'Topics',
            required: false,
            options: ['Product', 'Support'],
        },
        {
            id: 'choice-id',
            type: 'MULTIPLE_CHOICE',
            title: 'Rating',
            required: false,
            options: ['Good', 'Bad'],
        },
    ],
};

const responses: ResponsesQuery['responses'] = [
    {
        id: 'response-1',
        formId: 'form-1',
        submittedAt: '2026-12-06T15:00:00.000Z',
        answers: [
            { questionId: 'unknown-id', values: ['ignored'] },
            { questionId: 'choice-id', values: ['Good'] },
            { questionId: 'checkbox-id', values: ['Product', 'Support'] },
            { questionId: 'date-id', values: ['2026-12-05'] },
            { questionId: 'text-id', values: ['Helpful!'] },
        ],
    },
    {
        id: 'response-2',
        formId: 'form-1',
        submittedAt: '2026-12-07T10:00:00.000Z',
        answers: [
            { questionId: 'text-id', values: [''] },
            { questionId: 'checkbox-id', values: [] },
        ],
    },
];

describe('buildResponseViews', () => {
    it('joins answers in form order, ignores unknown IDs, and formats dates and checkbox values', () => {
        const [view] = buildResponseViews(form, responses);

        expect(view).toEqual({
            id: 'response-1',
            submittedAt: 'Dec 6, 2026',
            answers: [
                {
                    questionId: 'text-id',
                    questionTitle: 'Comment',
                    value: 'Helpful!',
                },
                {
                    questionId: 'date-id',
                    questionTitle: 'Visit date',
                    value: 'Dec 5, 2026',
                },
                {
                    questionId: 'checkbox-id',
                    questionTitle: 'Topics',
                    value: 'Product, Support',
                },
                {
                    questionId: 'choice-id',
                    questionTitle: 'Rating',
                    value: 'Good',
                },
            ],
        });
        expect(view?.answers).toHaveLength(form.questions.length);
    });

    it('shows a dash for missing or empty answers', () => {
        const [, view] = buildResponseViews(form, responses);

        expect(view?.answers.map((answer) => answer.value)).toEqual([
            '-',
            '-',
            '-',
            '-',
        ]);
    });
});
