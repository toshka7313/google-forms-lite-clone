import { createSelector } from '@reduxjs/toolkit';
import { validateFormInput } from '@forms/shared';
import type { RootState } from '../../app/store';
import { toFormInput } from './services/toCreateFormVariables';
import type { FormDraft } from './slice/formBuilderSlice';

const selectFormBuilderState = (state: RootState) => state.formBuilder;

export const selectDraft = createSelector(
    [selectFormBuilderState],
    ({ title, description, questions }): FormDraft => ({
        title,
        description,
        questions,
    }),
);

export const selectDraftErrors = createSelector(
    [selectFormBuilderState, selectDraft],
    (state, draft) => {
        if (!state.touched && !state.submitAttempted) {
            return [];
        }

        return validateFormInput(toFormInput(draft));
    },
);
