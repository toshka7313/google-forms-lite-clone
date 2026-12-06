import type { FormQuery, ResponsesQuery } from '../../../shared/api/generated';
import { formatDate } from '../../../shared/lib/formatDate';

type Form = NonNullable<FormQuery['form']>;
type Response = ResponsesQuery['responses'][number];

export interface ResponseView {
    id: string;
    submittedAt: string;
    answers: {
        questionId: string;
        questionTitle: string;
        value: string;
    }[];
}

function formatAnswer(
    question: Form['questions'][number],
    values: string[],
): string {
    const nonEmptyValues = values.filter((value) => value.trim().length > 0);
    if (nonEmptyValues.length === 0) {
        return '-';
    }

    const firstValue = nonEmptyValues[0];
    if (firstValue === undefined) {
        return '-';
    }

    switch (question.type) {
        case 'DATE':
            return formatDate(firstValue);
        case 'CHECKBOX':
            return nonEmptyValues.join(', ');
        case 'MULTIPLE_CHOICE':
        case 'TEXT':
            return nonEmptyValues.join(', ');
        default: {
            const exhaustiveCheck: never = question.type;
            return exhaustiveCheck;
        }
    }
}

export function buildResponseViews(
    form: Form,
    responses: Response[],
): ResponseView[] {
    const questionsById = new Map(
        form.questions.map((question) => [question.id, question]),
    );

    return responses.map((response) => {
        const answersByQuestionId = new Map(
            response.answers
                .filter((answer) => questionsById.has(answer.questionId))
                .map((answer) => [answer.questionId, answer]),
        );

        return {
            id: response.id,
            submittedAt: formatDate(response.submittedAt),
            answers: form.questions.map((question) => ({
                questionId: question.id,
                questionTitle: question.title,
                value: formatAnswer(
                    question,
                    answersByQuestionId.get(question.id)?.values ?? [],
                ),
            })),
        };
    });
}
