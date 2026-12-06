import { api as generatedApi } from './generated';

export const enhancedApi = generatedApi.enhanceEndpoints({
    addTagTypes: ['Form', 'Responses'],
    endpoints: {
        Forms: {
            providesTags: [{ type: 'Form', id: 'LIST' }],
        },
        Form: {
            providesTags: (_result, _error, { id }) => [{ type: 'Form', id }],
        },
        Responses: {
            providesTags: (_result, _error, { formId }) => [
                { type: 'Responses', id: formId },
            ],
        },
        CreateForm: {
            invalidatesTags: [{ type: 'Form', id: 'LIST' }],
        },
        SubmitResponse: {
            invalidatesTags: (_result, _error, { formId }) => [
                { type: 'Responses', id: formId },
            ],
        },
    },
});

export const {
    useFormsQuery,
    useLazyFormsQuery,
    useFormQuery,
    useLazyFormQuery,
    useResponsesQuery,
    useLazyResponsesQuery,
    useCreateFormMutation,
    useSubmitResponseMutation,
} = enhancedApi;
