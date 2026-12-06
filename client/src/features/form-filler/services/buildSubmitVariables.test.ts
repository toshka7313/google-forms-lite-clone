import { describe, expect, it } from 'vitest';
import type { FormQuery } from '../../../shared/api/generated';
import { buildSubmitVariables } from './buildSubmitVariables';

const form: NonNullable<FormQuery['form']> = {
    id: 'form-123',
    title: 'Feedback',
    description: null,
    createdAt: '2026-12-06T00:00:00.000Z',
    questions: [
        {
            id: 'text-id',
            type: 'TEXT',
            title: 'Name',
            required: true,
            options: [],
        },
        {
            id: 'optional-id',
            type: 'DATE',
            title: 'Date',
            required: false,
            options: [],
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

describe('buildSubmitVariables', () => {
    it('maps question IDs and values and omits empty optional answers', () => {
        expect(
            buildSubmitVariables(form, {
                'text-id': ['Taylor'],
                'optional-id': [''],
                'choice-id': ['Good'],
                unknown: ['ignored'],
            }),
        ).toEqual({
            formId: 'form-123',
            answers: [
                { questionId: 'text-id', values: ['Taylor'] },
                { questionId: 'choice-id', values: ['Good'] },
            ],
        });
    });

    it('omits empty required answers so shared validation can report them', () => {
        expect(buildSubmitVariables(form, {})).toEqual({
            formId: 'form-123',
            answers: [],
        });
    });
});
