import { describe, expect, it } from 'vitest';
import { store } from '../../app/store';
import { selectDraft, selectDraftErrors } from './selectors';
import {
    addQuestion,
    reset,
    setTitle,
    updateQuestion,
} from './slice/formBuilderSlice';

describe('form builder selectors', () => {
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
