import type {
    FormQuery,
    SubmitResponseMutationVariables,
} from '../../../shared/api/generated';

type Form = NonNullable<FormQuery['form']>;
type SubmitVariables = Omit<SubmitResponseMutationVariables, 'answers'> & {
    answers: { questionId: string; values: string[] }[];
};

export function buildSubmitVariables(
    form: Form,
    values: Record<string, string[]>,
): SubmitVariables {
    return {
        formId: form.id,
        answers: form.questions.flatMap((question) => {
            const questionValues = values[question.id] ?? [];
            if (
                !question.required &&
                !questionValues.some((value) => value.trim())
            ) {
                return [];
            }

            if (!questionValues.some((value) => value.trim())) {
                return [];
            }

            return [{ questionId: question.id, values: questionValues }];
        }),
    };
}
