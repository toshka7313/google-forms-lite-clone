import { describe, expect, it } from 'vitest';
import type { QuestionInput } from '../../generated/types.js';
import type { FormInput } from './types.js';
import { validateFormInput } from './validateFormInput.js';

function question(overrides: Partial<QuestionInput> = {}): QuestionInput {
    return {
        type: 'TEXT',
        title: 'Question',
        required: false,
        options: [],
        ...overrides,
    };
}

function formInput(overrides: Partial<FormInput> = {}): FormInput {
    return {
        title: 'Form',
        description: null,
        questions: [question()],
        ...overrides,
    };
}

describe('validateFormInput', () => {
    it.each([
        ['duplicate options after trimming and case folding', ['Yes', ' yes ']],
        ['empty options', ['Yes', '   ']],
    ])('rejects %s', (_name, options) => {
        const issues = validateFormInput(
            formInput({
                questions: [question({ type: 'MULTIPLE_CHOICE', options })],
            }),
        );

        expect(issues.length).toBeGreaterThan(0);
        expect(issues[0]?.path).toMatch(/^questions\[0\]\.options/);
    });

    it.each(['TEXT', 'DATE'] as const)(
        'rejects options on %s questions',
        (type) => {
            const issues = validateFormInput(
                formInput({
                    questions: [question({ type, options: ['unexpected'] })],
                }),
            );

            expect(issues).toContainEqual({
                path: 'questions[0].options',
                message: 'Text and date questions cannot have options.',
            });
        },
    );

    it('requires at least two choice options', () => {
        const issues = validateFormInput(
            formInput({
                questions: [
                    question({ type: 'CHECKBOX', options: ['Only one'] }),
                ],
            }),
        );

        expect(issues).toContainEqual(
            expect.objectContaining({ path: 'questions[0].options' }),
        );
    });

    it.each([
        ['form title', formInput({ title: 'x'.repeat(121) }), 'title'],
        [
            'description',
            formInput({ description: 'x'.repeat(501) }),
            'description',
        ],
        [
            'question title',
            formInput({ questions: [question({ title: 'x'.repeat(201) })] }),
            'questions[0].title',
        ],
        [
            'option',
            formInput({
                questions: [
                    question({
                        type: 'CHECKBOX',
                        options: ['x'.repeat(101), 'Other'],
                    }),
                ],
            }),
            'questions[0].options[0]',
        ],
    ])('enforces maximum %s length', (_name, input, path) => {
        expect(validateFormInput(input)).toContainEqual(
            expect.objectContaining({ path }),
        );
    });

    it('requires a title and at least one question', () => {
        const issues = validateFormInput(
            formInput({ title: '  ', questions: [] }),
        );

        expect(issues.map((issue) => issue.path)).toEqual([
            'title',
            'questions',
        ]);
    });

    it('enforces the question and option count limits', () => {
        const tooManyQuestions = Array.from({ length: 51 }, () => question());
        const tooManyOptions = Array.from(
            { length: 21 },
            (_, index) => `Option ${index}`,
        );

        expect(
            validateFormInput(formInput({ questions: tooManyQuestions })),
        ).toContainEqual(expect.objectContaining({ path: 'questions' }));
        expect(
            validateFormInput(
                formInput({
                    questions: [
                        question({
                            type: 'MULTIPLE_CHOICE',
                            options: tooManyOptions,
                        }),
                    ],
                }),
            ),
        ).toContainEqual(
            expect.objectContaining({ path: 'questions[0].options' }),
        );
    });
});
