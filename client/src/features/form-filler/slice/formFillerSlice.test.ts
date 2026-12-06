import { describe, expect, it } from 'vitest';
import {
    formFillerReducer,
    init,
    reset,
    setValue,
    toggleCheckboxValue,
    toggleValue,
} from './formFillerSlice';

describe('formFiller reducer', () => {
    it('initializes per form and clears values when the route form changes', () => {
        let state = formFillerReducer(undefined, { type: 'init' });
        state = formFillerReducer(state, init('form-1'));
        state = formFillerReducer(
            state,
            setValue({ questionId: 'question-1', value: 'Answer' }),
        );
        state = formFillerReducer(state, init('form-1'));
        expect(state.values['question-1']).toEqual(['Answer']);

        state = formFillerReducer(state, init('form-2'));
        expect(state).toEqual({ formId: 'form-2', values: {} });
    });

    it('sets one value for text, radio, or date answers', () => {
        let state = formFillerReducer(undefined, init('form-1'));
        state = formFillerReducer(
            state,
            setValue({ questionId: 'question-1', value: 'first' }),
        );
        state = formFillerReducer(
            state,
            setValue({ questionId: 'question-1', value: 'second' }),
        );

        expect(state.values['question-1']).toEqual(['second']);
    });

    it('toggles checkbox selections and resets values without losing the form ID', () => {
        let state = formFillerReducer(undefined, init('form-1'));
        state = formFillerReducer(
            state,
            toggleCheckboxValue({
                questionId: 'question-1',
                value: 'A',
            }),
        );
        state = formFillerReducer(
            state,
            toggleCheckboxValue({
                questionId: 'question-1',
                value: 'B',
            }),
        );
        expect(state.values['question-1']).toEqual(['A', 'B']);

        state = formFillerReducer(
            state,
            toggleCheckboxValue({
                questionId: 'question-1',
                value: 'A',
            }),
        );
        expect(state.values['question-1']).toEqual(['B']);

        state = formFillerReducer(state, reset());
        expect(state).toEqual({ formId: 'form-1', values: {} });
    });
});

describe('toggleValue', () => {
    it('adds a missing value and removes an existing value without mutating input', () => {
        const values = ['A'];

        expect(toggleValue(values, 'B')).toEqual(['A', 'B']);
        expect(toggleValue(values, 'A')).toEqual([]);
        expect(values).toEqual(['A']);
    });
});
