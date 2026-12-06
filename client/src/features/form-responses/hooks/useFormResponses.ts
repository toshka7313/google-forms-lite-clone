import { skipToken } from '@reduxjs/toolkit/query';
import type { FormQuery } from '../../../shared/api/generated';
import {
    useFormQuery,
    useResponsesQuery,
} from '../../../shared/api/enhancedApi';
import { getErrorMessage } from '../../../shared/lib/getErrorMessage';
import {
    buildResponseViews,
    type ResponseView,
} from '../services/buildResponseViews';

export type FormResponsesStatus =
    | { status: 'loading' }
    | { status: 'error'; message: string; retry: () => void }
    | { status: 'notFound' }
    | {
          status: 'ready';
          form: NonNullable<FormQuery['form']>;
          responses: ResponseView[];
          isEmpty: boolean;
      };

export function useFormResponses(id: string | undefined): FormResponsesStatus {
    const formQuery = useFormQuery(id === undefined ? skipToken : { id });
    const responsesQuery = useResponsesQuery(
        id === undefined ? skipToken : { formId: id },
    );

    if (id === undefined) {
        return { status: 'notFound' };
    }

    const retry = () => {
        void formQuery.refetch();
        void responsesQuery.refetch();
    };

    if (
        formQuery.isLoading ||
        formQuery.isUninitialized ||
        responsesQuery.isLoading ||
        responsesQuery.isUninitialized
    ) {
        return { status: 'loading' };
    }

    if (formQuery.data?.form === null) {
        return { status: 'notFound' };
    }

    if (formQuery.isError) {
        return {
            status: 'error',
            message: getErrorMessage(formQuery.error),
            retry,
        };
    }

    if (responsesQuery.isError) {
        return {
            status: 'error',
            message: getErrorMessage(responsesQuery.error),
            retry,
        };
    }

    const form = formQuery.data?.form;
    const responses = responsesQuery.data?.responses;
    if (form === null || form === undefined) {
        return { status: 'notFound' };
    }
    if (responses === undefined) {
        return { status: 'loading' };
    }

    const responseViews = buildResponseViews(form, responses);
    return {
        status: 'ready',
        form,
        responses: responseViews,
        isEmpty: responseViews.length === 0,
    };
}
