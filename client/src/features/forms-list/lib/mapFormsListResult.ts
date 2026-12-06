import type { FormsQuery } from '../../../shared/api/generated';
import { getErrorMessage } from '../../../shared/lib/getErrorMessage';
import type { FormsListState } from '../types';
import type { useFormsQuery } from '../../../shared/api/enhancedApi';

type FormsListQueryResult = Pick<
    ReturnType<typeof useFormsQuery>,
    'error' | 'isError' | 'isLoading'
> & {
    data: FormsQuery | undefined;
    refetch: () => void;
};

export function mapFormsListResult(
    result: FormsListQueryResult,
): FormsListState {
    if (result.isLoading) {
        return { status: 'loading', refetch: result.refetch };
    }

    if (result.isError) {
        return {
            status: 'error',
            message: getErrorMessage(result.error),
            refetch: result.refetch,
        };
    }

    if (result.data === undefined) {
        return {
            status: 'error',
            message: 'Forms could not be loaded.',
            refetch: result.refetch,
        };
    }

    if (result.data.forms.length === 0) {
        return { status: 'empty', refetch: result.refetch };
    }

    return {
        status: 'ready',
        forms: result.data.forms,
        refetch: result.refetch,
    };
}
