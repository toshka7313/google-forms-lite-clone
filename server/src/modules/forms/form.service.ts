import type { Form, FormInput } from '@forms/shared';
import { validateFormInput } from '@forms/shared';
import { badUserInput } from '../../common/errors.js';
import type { Runtime } from '../../common/runtime.js';
import type { FormRepository } from './form.repository.js';

export interface FormService {
    createForm(input: FormInput): Form;
    getForm(id: string): Form | null;
    listForms(): Form[];
}

export function createFormService(
    repository: FormRepository,
    runtime: Runtime,
): FormService {
    return {
        createForm(input) {
            const issues = validateFormInput(input);
            if (issues.length > 0) {
                throw badUserInput(issues);
            }

            const form: Form = {
                id: runtime.idGenerator(),
                title: input.title.trim(),
                description: input.description?.trim() || null,
                questions: input.questions.map((question) => ({
                    id: runtime.idGenerator(),
                    type: question.type,
                    title: question.title.trim(),
                    required: question.required ?? false,
                    options: (question.options ?? []).map((option) =>
                        option.trim(),
                    ),
                })),
                createdAt: runtime.clock().toISOString(),
            };

            repository.save(form);
            return form;
        },
        getForm(id) {
            return repository.findById(id);
        },
        listForms() {
            return repository.list();
        },
    };
}
