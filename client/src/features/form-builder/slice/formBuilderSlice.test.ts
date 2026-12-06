import { describe, expect, it } from 'vitest';
import {
    addOption,
    addQuestion,
    formBuilderReducer,
    markSubmitAttempted,
    moveQuestion,
    removeOption,
    removeQuestion,
    reset,
    setDescription,
    setTitle,
    toggleRequired,
    updateOption,
    updateQuestion,
} from './formBuilderSlice';

function initialState() {
    return formBuilderReducer(undefined, { type: 'init' });
}

function addTextQuestion() {
    return addQuestion('TEXT');
}

describe('formBuilderReducer', () => {
    it('sets the title and description and marks the draft touched', () => {
        let state = initialState();
        state = formBuilderReducer(state, setTitle('Feedback'));
        state = formBuilderReducer(state, setDescription('Tell us more'));

        expect(state.title).toBe('Feedback');
        expect(state.description).toBe('Tell us more');
        expect(state.touched).toBe(true);
    });

    it('adds choice questions with two empty options and other types without options', () => {
        const choice = addQuestion('MULTIPLE_CHOICE');
        let state = formBuilderReducer(initialState(), choice);

        expect(state.questions[0]).toMatchObject({
            clientId: choice.payload.clientId,
            type: 'MULTIPLE_CHOICE',
            options: ['', ''],
        });
        expect(state.questions[0]?.clientId).toBeTruthy();

        state = formBuilderReducer(state, addQuestion('CHECKBOX'));
        state = formBuilderReducer(state, addTextQuestion());
        state = formBuilderReducer(state, addQuestion('DATE'));

        expect(state.questions.map((question) => question.options)).toEqual([
            ['', ''],
            ['', ''],
            [],
            [],
        ]);
    });

    it('removes a question by clientId', () => {
        let state = formBuilderReducer(initialState(), addTextQuestion());
        const clientId = state.questions[0]!.clientId;
        state = formBuilderReducer(state, addQuestion('DATE'));
        state = formBuilderReducer(state, removeQuestion(clientId));

        expect(state.questions).toHaveLength(1);
        expect(state.questions[0]?.type).toBe('DATE');
    });

    it('moves questions and ignores boundary or unknown moves', () => {
        let state = formBuilderReducer(initialState(), addTextQuestion());
        state = formBuilderReducer(state, addQuestion('DATE'));
        state = formBuilderReducer(state, addQuestion('CHECKBOX'));
        const [first, second, third] = state.questions;

        state = formBuilderReducer(
            state,
            moveQuestion({ clientId: second!.clientId, direction: 'up' }),
        );
        expect(state.questions.map((question) => question.clientId)).toEqual([
            second!.clientId,
            first!.clientId,
            third!.clientId,
        ]);

        const beforeBoundaryMove = state;
        state = formBuilderReducer(
            state,
            moveQuestion({ clientId: second!.clientId, direction: 'up' }),
        );
        expect(state).toBe(beforeBoundaryMove);
        state = formBuilderReducer(
            state,
            moveQuestion({ clientId: 'missing', direction: 'down' }),
        );
        expect(state).toBe(beforeBoundaryMove);

        state = formBuilderReducer(
            state,
            moveQuestion({ clientId: second!.clientId, direction: 'down' }),
        );
        expect(state.questions.map((question) => question.clientId)).toEqual([
            first!.clientId,
            second!.clientId,
            third!.clientId,
        ]);
    });

    it('updates question fields and resets options when changing types', () => {
        let state = formBuilderReducer(
            initialState(),
            addQuestion('MULTIPLE_CHOICE'),
        );
        const clientId = state.questions[0]!.clientId;
        state = formBuilderReducer(
            state,
            updateQuestion({ clientId, changes: { title: 'Choose one' } }),
        );
        state = formBuilderReducer(
            state,
            updateQuestion({ clientId, changes: { type: 'CHECKBOX' } }),
        );
        expect(state.questions[0]).toMatchObject({
            title: 'Choose one',
            type: 'CHECKBOX',
            options: ['', ''],
        });

        state = formBuilderReducer(
            state,
            updateQuestion({ clientId, changes: { type: 'TEXT' } }),
        );
        expect(state.questions[0]?.options).toEqual([]);
        state = formBuilderReducer(
            state,
            updateQuestion({ clientId, changes: { type: 'DATE' } }),
        );
        expect(state.questions[0]?.options).toEqual([]);
        state = formBuilderReducer(
            state,
            updateQuestion({
                clientId,
                changes: { type: 'MULTIPLE_CHOICE' },
            }),
        );
        expect(state.questions[0]?.options).toEqual(['', '']);
    });

    it('toggles required', () => {
        let state = formBuilderReducer(initialState(), addTextQuestion());
        const clientId = state.questions[0]!.clientId;
        state = formBuilderReducer(state, toggleRequired(clientId));
        expect(state.questions[0]?.required).toBe(true);
        state = formBuilderReducer(state, toggleRequired(clientId));
        expect(state.questions[0]?.required).toBe(false);
    });

    it('adds, updates, and removes options while preserving the minimum of two', () => {
        let state = formBuilderReducer(
            initialState(),
            addQuestion('MULTIPLE_CHOICE'),
        );
        const clientId = state.questions[0]!.clientId;

        state = formBuilderReducer(state, addOption(clientId));
        expect(state.questions[0]?.options).toEqual(['', '', '']);
        state = formBuilderReducer(
            state,
            updateOption({ clientId, optionIndex: 1, value: 'Second' }),
        );
        expect(state.questions[0]?.options[1]).toBe('Second');
        state = formBuilderReducer(
            state,
            removeOption({ clientId, optionIndex: 0 }),
        );
        expect(state.questions[0]?.options).toEqual(['Second', '']);
        const atMinimum = state;
        state = formBuilderReducer(
            state,
            removeOption({ clientId, optionIndex: 0 }),
        );
        expect(state).toBe(atMinimum);
    });

    it('marks submit attempts and resets the complete draft', () => {
        let state = formBuilderReducer(initialState(), addTextQuestion());
        state = formBuilderReducer(state, markSubmitAttempted());
        expect(state.submitAttempted).toBe(true);

        state = formBuilderReducer(state, reset());
        expect(state).toEqual({
            title: '',
            description: '',
            questions: [],
            touched: false,
            submitAttempted: false,
        });
    });
});
