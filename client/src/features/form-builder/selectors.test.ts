import { describe, expect, it } from 'vitest';
import { store } from '../../app/store';
import {
    selectDraft,
    selectDraftErrors,
    selectDraftErrorsByPath,
    toErrorsByPath,
} from './selectors';
import {
    addQuestion,
    reset,
    setTitle,
    updateQuestion,
} from './slice/formBuilderSlice';

describe('form builder selectors', () => {
    it('creates an empty lookup with no issues', () => {
        expect(toErrorsByPath([])).toEqual({});
    });

    it('maps paths to the first message and keeps the first duplicate', () => {
        expect(
            toErrorsByPath([
                { path: 'title', message: 'First' },
                { path: 'title', message: 'Second' },
                { path: 'questions', message: 'Add a question' },
            ]),
        ).toEqual({
            title: 'First',
            questions: 'Add a question',
        });
    });

    it('memoizes the lookup for the same draft error input', () => {
        store.dispatch(reset());
        const first = selectDraftErrorsByPath(store.getState());
        const second = selectDraftErrorsByPath(store.getState());

        expect(first).toBe(second);
    });
    it('maps the draft for validation and hides errors until interaction', () => {
        store.dispatch(reset());
        expect(selectDraftErrors(store.getState())).toEqual([]);

        store.dispatch(setTitle('  '));
        expect(selectDraft(store.getState()).title).toBe('  ');
        expect(selectDraftErrors(store.getState())).toEqual(
            expect.arrayContaining([
                { path: 'title', message: 'Title is required.' },
                {
                    path: 'questions',
                    message: 'At least one question is required.',
                },
            ]),
        );
    });

    it('validates choice options after mapping the draft', () => {
        store.dispatch(reset());
        store.dispatch(setTitle('Feedback'));
        const action = addQuestion('CHECKBOX');
        store.dispatch(action);
        store.dispatch(
            updateQuestion({
                clientId: action.payload.clientId,
                changes: { title: 'Choose' },
            }),
        );

        expect(selectDraftErrors(store.getState())).toEqual(
            expect.arrayContaining([
                {
                    path: 'questions[0].options[0]',
                    message: 'Options cannot be empty.',
                },
            ]),
        );
    });
});
