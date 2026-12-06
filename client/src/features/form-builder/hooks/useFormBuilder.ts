import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { validateFormInput } from '@forms/shared';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { useCreateFormMutation } from '../../../shared/api/enhancedApi';
import { getErrorMessage } from '../../../shared/lib/getErrorMessage';
import {
    selectDraft,
    selectDraftErrors,
    selectDraftErrorsByPath,
} from '../selectors';
import {
    addOption as addOptionAction,
    addQuestion as addQuestionAction,
    markSubmitAttempted,
    moveQuestion as moveQuestionAction,
    removeOption as removeOptionAction,
    removeQuestion as removeQuestionAction,
    reset,
    setDescription,
    setTitle,
    toggleRequired as toggleRequiredAction,
    updateOption as updateOptionAction,
    updateQuestion as updateQuestionAction,
} from '../slice/formBuilderSlice';
import {
    toCreateFormVariables,
    toFormInput,
} from '../services/toCreateFormVariables';

export function useFormBuilder() {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const draft = useAppSelector(selectDraft);
    const errors = useAppSelector(selectDraftErrors);
    const errorsByPath = useAppSelector(selectDraftErrorsByPath);
    const [createForm, { isLoading: isSaving }] = useCreateFormMutation();
    const [submitError, setSubmitError] = useState<string | null>(null);

    const handlers = {
        setTitle: (value: string) => dispatch(setTitle(value)),
        setDescription: (value: string) => dispatch(setDescription(value)),
        addQuestion: (type: (typeof draft.questions)[number]['type']) =>
            dispatch(addQuestionAction(type)),
        removeQuestion: (clientId: string) =>
            dispatch(removeQuestionAction(clientId)),
        moveQuestion: (clientId: string, direction: 'up' | 'down') =>
            dispatch(moveQuestionAction({ clientId, direction })),
        updateQuestion: (
            clientId: string,
            changes: Partial<
                Pick<(typeof draft.questions)[number], 'title' | 'type'>
            >,
        ) => dispatch(updateQuestionAction({ clientId, changes })),
        toggleRequired: (clientId: string) =>
            dispatch(toggleRequiredAction(clientId)),
        addOption: (clientId: string) => dispatch(addOptionAction(clientId)),
        updateOption: (clientId: string, optionIndex: number, value: string) =>
            dispatch(updateOptionAction({ clientId, optionIndex, value })),
        removeOption: (clientId: string, optionIndex: number) =>
            dispatch(removeOptionAction({ clientId, optionIndex })),
    };

    const canSubmit = validateFormInput(toFormInput(draft)).length === 0;
    const saveHint = canSubmit
        ? null
        : 'Add a title and at least one valid question to save';

    async function submit(event?: FormEvent<HTMLFormElement>) {
        event?.preventDefault();
        dispatch(markSubmitAttempted());
        setSubmitError(null);
        if (!canSubmit || isSaving) {
            return;
        }

        try {
            await createForm(toCreateFormVariables(draft)).unwrap();
            dispatch(reset());
            await navigate('/');
        } catch (error) {
            setSubmitError(getErrorMessage(error));
        }
    }

    return {
        draft,
        errors,
        errorsByPath,
        canSubmit,
        saveHint,
        handlers,
        submit,
        isSaving,
        submitError,
    };
}
