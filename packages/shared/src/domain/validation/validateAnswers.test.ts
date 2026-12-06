import { describe, expect, it } from 'vitest';
import type { AnswerInput, Form } from '../../generated/types.js';
import { validateAnswers } from './validateAnswers.js';

const form: Form = {
    id: 'form-1',
    title: 'Form',
    description: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    questions: [
        {
            id: 'text',
            type: 'TEXT',
            title: 'Text',
            required: false,
            options: [],
        },
        {
            id: 'choice',
            type: 'MULTIPLE_CHOICE',
            title: 'Choice',
            required: false,
            options: ['A', 'B'],
        },
        {
            id: 'checkbox',
            type: 'CHECKBOX',
            title: 'Checkbox',
            required: true,
            options: ['A', 'B'],
        },
        {
            id: 'date',
            type: 'DATE',
            title: 'Date',
            required: false,
            options: [],
        },
    ],
};

function answer(questionId: string, values: string[]): AnswerInput {
    return { questionId, values };
}

describe('validateAnswers', () => {
    it.each([
        ['required checkbox with no values', [answer('checkbox', [])]],
        ['unknown question id', [answer('unknown', ['value'])]],
        [
            'duplicate question id',
            [answer('text', ['one']), answer('text', ['two'])],
        ],
        ['unlisted choice option', [answer('choice', ['C'])]],
        ['invalid calendar date', [answer('date', ['2025-02-30'])]],
        ['over-length text answer', [answer('text', ['x'.repeat(2001)])]],
    ])('rejects %s', (_name, answers) => {
        expect(validateAnswers(form, answers).length).toBeGreaterThan(0);
    });

    it('checks required checkbox and unknown question paths', () => {
        expect(validateAnswers(form, [answer('checkbox', [])])).toContainEqual(
            expect.objectContaining({ path: 'answers.checkbox' }),
        );
        expect(
            validateAnswers(form, [answer('unknown', ['x'])]),
        ).toContainEqual(
            expect.objectContaining({ path: 'answers[0].questionId' }),
        );
    });

    it('requires one value for text and multiple-choice answers', () => {
        const issues = validateAnswers(form, [
            answer('text', []),
            answer('choice', ['A', 'B']),
        ]);

        expect(issues).toContainEqual(
            expect.objectContaining({ path: 'answers[0].values' }),
        );
        expect(issues).toContainEqual(
            expect.objectContaining({ path: 'answers[1].values' }),
        );
    });

    it('accepts a real leap day and rejects repeated or unlisted checkbox values', () => {
        expect(
            validateAnswers(form, [
                answer('date', ['2024-02-29']),
                answer('checkbox', ['A']),
            ]),
        ).toEqual([]);

        const issues = validateAnswers(form, [
            answer('checkbox', ['A', 'A', 'C']),
        ]);
        expect(issues).toContainEqual(
            expect.objectContaining({
                message: 'Checkbox answers cannot contain duplicates.',
            }),
        );
        expect(issues).toContainEqual(
            expect.objectContaining({
                message: 'The selected option is not available.',
            }),
        );
    });
});
