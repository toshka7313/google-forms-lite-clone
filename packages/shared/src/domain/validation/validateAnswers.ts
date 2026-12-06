import type { AnswerInput, Form } from '../../generated/types.js';
import { MAX_TEXT_ANSWER_LENGTH } from '../constants.js';
import type { ValidationIssue } from './types.js';

function isRealDate(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const date = new Date(`${value}T00:00:00.000Z`);
    return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
    );
}

function hasNonEmptyValue(values: readonly string[]): boolean {
    return values.some((value) => value.trim().length > 0);
}

export function validateAnswers(
    form: Form,
    answers: readonly AnswerInput[],
): ValidationIssue[] {
    const issues: ValidationIssue[] = [];
    const answersByQuestionId = new Map<string, AnswerInput>();
    const questionsById = new Map(
        form.questions.map((question) => [question.id, question]),
    );

    answers.forEach((answer, answerIndex) => {
        const answerPath = `answers[${answerIndex}]`;

        if (answersByQuestionId.has(answer.questionId)) {
            issues.push({
                path: `${answerPath}.questionId`,
                message: 'Only one answer per question is allowed.',
            });
        } else {
            answersByQuestionId.set(answer.questionId, answer);
        }

        const question = questionsById.get(answer.questionId);
        if (question === undefined) {
            issues.push({
                path: `${answerPath}.questionId`,
                message: 'The question does not belong to this form.',
            });
            return;
        }

        switch (question.type) {
            case 'TEXT':
                if (answer.values.length !== 1) {
                    issues.push({
                        path: `${answerPath}.values`,
                        message: 'Text answers must contain exactly one value.',
                    });
                }
                answer.values.forEach((value, valueIndex) => {
                    if (value.length > MAX_TEXT_ANSWER_LENGTH) {
                        issues.push({
                            path: `${answerPath}.values[${valueIndex}]`,
                            message: `Text answers must be at most ${MAX_TEXT_ANSWER_LENGTH} characters.`,
                        });
                    }
                });
                break;
            case 'DATE':
                if (answer.values.length !== 1) {
                    issues.push({
                        path: `${answerPath}.values`,
                        message: 'Date answers must contain exactly one value.',
                    });
                } else {
                    const dateValue = answer.values[0];
                    if (dateValue === undefined || !isRealDate(dateValue)) {
                        issues.push({
                            path: `${answerPath}.values[0]`,
                            message:
                                'Date answers must be valid YYYY-MM-DD dates.',
                        });
                    }
                }
                break;
            case 'MULTIPLE_CHOICE':
                if (answer.values.length !== 1) {
                    issues.push({
                        path: `${answerPath}.values`,
                        message:
                            'Multiple-choice answers must contain exactly one value.',
                    });
                }
                answer.values.forEach((value, valueIndex) => {
                    if (!question.options.includes(value)) {
                        issues.push({
                            path: `${answerPath}.values[${valueIndex}]`,
                            message: 'The selected option is not available.',
                        });
                    }
                });
                break;
            case 'CHECKBOX': {
                const seenValues = new Set<string>();
                answer.values.forEach((value, valueIndex) => {
                    const valuePath = `${answerPath}.values[${valueIndex}]`;
                    if (seenValues.has(value)) {
                        issues.push({
                            path: valuePath,
                            message:
                                'Checkbox answers cannot contain duplicates.',
                        });
                    }
                    seenValues.add(value);

                    if (!question.options.includes(value)) {
                        issues.push({
                            path: valuePath,
                            message: 'The selected option is not available.',
                        });
                    }
                });
                break;
            }
        }
    });

    form.questions.forEach((question) => {
        if (!question.required) {
            return;
        }

        const answer = answersByQuestionId.get(question.id);
        if (answer === undefined || !hasNonEmptyValue(answer.values)) {
            issues.push({
                path: `answers.${question.id}`,
                message: 'A non-empty answer is required.',
            });
        }
    });

    return issues;
}
