import type { AnswerInput, Form, Response } from '@forms/shared';
import { validateAnswers } from '@forms/shared';
import { notFound, badUserInput } from '../../common/errors.js';
import type { Runtime } from '../../common/runtime.js';
import type { FormRepository } from '../forms/form.repository.js';
import type { ResponseRepository } from './response.repository.js';

export interface ResponseService {
    listResponses(formId: string): Response[];
    submitResponse(formId: string, answers: readonly AnswerInput[]): Response;
}

export function createResponseService(
    forms: FormRepository,
    responses: ResponseRepository,
    runtime: Runtime,
): ResponseService {
    function requireForm(formId: string): Form {
        const form = forms.findById(formId);
        if (form === null) {
            throw notFound(`Form ${formId} was not found.`);
        }
        return form;
    }

    return {
        listResponses(formId) {
            requireForm(formId);
            return responses.listByFormId(formId);
        },
        submitResponse(formId, answers) {
            const form = requireForm(formId);
            const issues = validateAnswers(form, answers);
            if (issues.length > 0) {
                throw badUserInput(issues);
            }

            const response: Response = {
                id: runtime.idGenerator(),
                formId,
                submittedAt: runtime.clock().toISOString(),
                answers: answers.map(({ questionId, values }) => ({
                    questionId,
                    values: [...values],
                })),
            };

            responses.save(response);
            return response;
        },
    };
}
