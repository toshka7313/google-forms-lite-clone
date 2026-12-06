import { useEffect, useMemo, useState } from 'react';
import { skipToken } from '@reduxjs/toolkit/query';
import { validateAnswers } from '@forms/shared';
import type { ValidationIssue } from '@forms/shared';
import type { FormQuery } from '../../../shared/api/generated';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import {
    useFormQuery,
    useSubmitResponseMutation,
} from '../../../shared/api/enhancedApi';
import { getErrorMessage } from '../../../shared/lib/getErrorMessage';
import {
    init,
    reset,
    setValue,
    toggleCheckboxValue,
} from '../slice/formFillerSlice';
import { buildSubmitVariables } from '../services/buildSubmitVariables';

export type FormFillerStatus =
    | { status: 'loading' }
    | { status: 'error'; message: string; retry: () => void }
    | { status: 'notFound' }
    | {
          status: 'ready';
          form: NonNullable<FormQuery['form']>;
          values: Record<string, string[]>;
          errors: Record<string, string[]>;
          submitState: 'idle' | 'submitting' | 'success' | 'error';
          submitError: string | null;
          submitAttempted: boolean;
          submit: () => Promise<void>;
          setQuestionValue: (questionId: string, value: string) => void;
          toggleQuestionValue: (questionId: string, value: string) => void;
          submitAnotherResponse: () => void;
      };

function mapValidationErrors(
    issues: ValidationIssue[],
    form: NonNullable<FormQuery['form']>,
    answers: ReturnType<typeof buildSubmitVariables>['answers'],
): Record<string, string[]> {
    const errors: Record<string, string[]> = {};

    for (const issue of issues) {
        const requiredAnswer = issue.path.match(/^answers\.(.+)$/);
        const answerIndex = issue.path.match(/^answers\[(\d+)]/);
        const questionId =
            requiredAnswer?.[1] ??
            (answerIndex?.[1] !== undefined
                ? answers[Number(answerIndex[1])]?.questionId
                : undefined);

        if (questionId !== undefined) {
            errors[questionId] = [...(errors[questionId] ?? []), issue.message];
        }
    }

    for (const question of form.questions) {
        const questionErrors = errors[question.id];
        if (
            question.required &&
            (questionErrors === undefined || questionErrors.length === 0)
        ) {
            const hasAnswer = answers.some(
                (answer) =>
                    answer.questionId === question.id &&
                    answer.values.some((value) => value.trim().length > 0),
            );
            if (!hasAnswer) {
                errors[question.id] = ['A non-empty answer is required.'];
            }
        }
    }

    return errors;
}

export function useFormFiller(id: string | undefined): FormFillerStatus {
    const dispatch = useAppDispatch();
    const fillerState = useAppSelector((state) => state.formFiller);
    const [submitResponse, submitResult] = useSubmitResponseMutation();
    const [submitAttempted, setSubmitAttempted] = useState(false);
    const [submitState, setSubmitState] = useState<
        'idle' | 'submitting' | 'success' | 'error'
    >('idle');
    const [submitError, setSubmitError] = useState<string | null>(null);
    const query = useFormQuery(id === undefined ? skipToken : { id });

    useEffect(() => {
        if (id !== undefined) {
            dispatch(init(id));
        }
        setSubmitAttempted(false);
        setSubmitState('idle');
        setSubmitError(null);
    }, [dispatch, id]);

    const form = query.data?.form;
    const values =
        id !== undefined && fillerState.formId === id ? fillerState.values : {};
    const variables = useMemo(
        () =>
            form === null || form === undefined
                ? null
                : buildSubmitVariables(form, values),
        [form, values],
    );
    const errors = useMemo(() => {
        if (
            !submitAttempted ||
            form === null ||
            form === undefined ||
            variables === null
        ) {
            return {};
        }
        return mapValidationErrors(
            validateAnswers(form, variables.answers),
            form,
            variables.answers,
        );
    }, [form, submitAttempted, variables]);

    if (id === undefined) {
        return { status: 'notFound' };
    }
    if (query.isLoading || query.isUninitialized) {
        return { status: 'loading' };
    }
    if (query.isError) {
        return {
            status: 'error',
            message: getErrorMessage(query.error),
            retry: () => {
                void query.refetch();
            },
        };
    }
    if (form === null || form === undefined) {
        return { status: 'notFound' };
    }
    const readyForm = form;

    async function submit() {
        setSubmitAttempted(true);
        setSubmitError(null);
        const submitVariables = buildSubmitVariables(readyForm, values);
        const validationErrors = validateAnswers(
            readyForm,
            submitVariables.answers,
        );
        if (validationErrors.length > 0) {
            setSubmitState('idle');
            return;
        }

        setSubmitState('submitting');
        try {
            await submitResponse(submitVariables).unwrap();
            setSubmitState('success');
        } catch (error) {
            setSubmitState('error');
            setSubmitError(getErrorMessage(error));
        }
    }

    function setQuestionValue(questionId: string, value: string) {
        dispatch(setValue({ questionId, value }));
        if (submitState === 'error') {
            setSubmitState('idle');
            setSubmitError(null);
        }
    }

    function toggleQuestionValue(questionId: string, value: string) {
        dispatch(toggleCheckboxValue({ questionId, value }));
        if (submitState === 'error') {
            setSubmitState('idle');
            setSubmitError(null);
        }
    }

    function submitAnotherResponse() {
        dispatch(reset());
        setSubmitAttempted(false);
        setSubmitState('idle');
        setSubmitError(null);
    }

    return {
        status: 'ready',
        form: readyForm,
        values,
        errors,
        submitState: submitResult.isLoading ? 'submitting' : submitState,
        submitError,
        submitAttempted,
        submit,
        setQuestionValue,
        toggleQuestionValue,
        submitAnotherResponse,
    };
}
