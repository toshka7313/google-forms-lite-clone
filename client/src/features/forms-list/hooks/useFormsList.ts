import { useFormsQuery } from '../../../shared/api/enhancedApi';
import { mapFormsListResult } from '../lib/mapFormsListResult';

export function useFormsList() {
    const query = useFormsQuery();

    return mapFormsListResult({
        data: query.data,
        error: query.error,
        isError: query.isError,
        isLoading: query.isLoading,
        refetch: () => {
            void query.refetch();
        },
    });
}
