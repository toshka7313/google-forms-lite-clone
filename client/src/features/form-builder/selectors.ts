import { createSelector } from '@reduxjs/toolkit';
import { validateFormInput } from '@forms/shared';
import type { RootState } from '../../app/store';
import { toFormInput } from './services/toCreateFormVariables';
import type { FormDraft } from './slice/formBuilderSlice';
import type { ValidationIssue } from '@forms/shared';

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

export const selectDraftErrorsByPath = createSelector(
    [selectDraftErrors],
    toErrorsByPath,
);

export function toErrorsByPath(
    issues: readonly ValidationIssue[],
): Record<string, string> {
    const errorsByPath: Record<string, string> = {};

    for (const issue of issues) {
        if (errorsByPath[issue.path] === undefined) {
            errorsByPath[issue.path] = issue.message;
        }
    }

    return errorsByPath;
}
