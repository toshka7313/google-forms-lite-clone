import type { FormInput } from '@forms/shared';
import type { CreateFormMutationVariables } from '../../../shared/api/generated';
import type { FormDraft } from '../slice/formBuilderSlice';

export function toFormInput(draft: FormDraft): FormInput {
    return {
        title: draft.title,
        description: draft.description,
        questions: draft.questions.map((question) => ({
            title: question.title,
            type: question.type,
            required: question.required,
            ...(question.type === 'MULTIPLE_CHOICE' ||
            question.type === 'CHECKBOX'
                ? { options: question.options }
                : {}),
        })),
    };
}

export function toCreateFormVariables(
    draft: FormDraft,
): CreateFormMutationVariables {
    const input = toFormInput(draft);
    return {
        title: input.title.trim(),
        description: input.description?.trim() || null,
        questions: input.questions.map((question) => ({
            title: question.title.trim(),
            type: question.type,
            required: question.required,
            ...(question.type === 'MULTIPLE_CHOICE' ||
            question.type === 'CHECKBOX'
                ? {
                      options: (question.options ?? []).map((option) =>
                          option.trim(),
                      ),
                  }
                : {}),
        })),
    };
}
