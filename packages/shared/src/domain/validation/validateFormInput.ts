import {
    MAX_DESCRIPTION_LENGTH,
    MAX_FORM_TITLE_LENGTH,
    MAX_OPTION_LENGTH,
    MAX_OPTIONS_PER_QUESTION,
    MAX_QUESTIONS,
    MAX_QUESTION_TITLE_LENGTH,
} from '../constants.js';
import type { FormInput, ValidationIssue } from './types.js';

export function validateFormInput(input: FormInput): ValidationIssue[] {
    const issues: ValidationIssue[] = [];

    if (input.title.trim().length === 0) {
        issues.push({ path: 'title', message: 'Title is required.' });
    } else if (input.title.trim().length > MAX_FORM_TITLE_LENGTH) {
        issues.push({
            path: 'title',
            message: `Title must be at most ${MAX_FORM_TITLE_LENGTH} characters.`,
        });
    }

    if (
        input.description !== null &&
        input.description !== undefined &&
        input.description.length > MAX_DESCRIPTION_LENGTH
    ) {
        issues.push({
            path: 'description',
            message: `Description must be at most ${MAX_DESCRIPTION_LENGTH} characters.`,
        });
    }

    if (input.questions.length === 0) {
        issues.push({
            path: 'questions',
            message: 'At least one question is required.',
        });
    } else if (input.questions.length > MAX_QUESTIONS) {
        issues.push({
            path: 'questions',
            message: `A form may have at most ${MAX_QUESTIONS} questions.`,
        });
    }

    input.questions.forEach((question, questionIndex) => {
        const questionPath = `questions[${questionIndex}]`;

        if (question.title.trim().length === 0) {
            issues.push({
                path: `${questionPath}.title`,
                message: 'Question title is required.',
            });
        } else if (question.title.trim().length > MAX_QUESTION_TITLE_LENGTH) {
            issues.push({
                path: `${questionPath}.title`,
                message: `Question title must be at most ${MAX_QUESTION_TITLE_LENGTH} characters.`,
            });
        }

        const options = question.options ?? [];
        const isChoiceQuestion =
            question.type === 'MULTIPLE_CHOICE' || question.type === 'CHECKBOX';

        if (!isChoiceQuestion && options.length > 0) {
            issues.push({
                path: `${questionPath}.options`,
                message: 'Text and date questions cannot have options.',
            });
            return;
        }

        if (!isChoiceQuestion) {
            return;
        }

        if (options.length < 2) {
            issues.push({
                path: `${questionPath}.options`,
                message: 'Choice questions must have at least two options.',
            });
        }
        if (options.length > MAX_OPTIONS_PER_QUESTION) {
            issues.push({
                path: `${questionPath}.options`,
                message: `A choice question may have at most ${MAX_OPTIONS_PER_QUESTION} options.`,
            });
        }

        const seenOptions = new Set<string>();
        options.forEach((option, optionIndex) => {
            const optionPath = `${questionPath}.options[${optionIndex}]`;
            const normalizedOption = option.trim();

            if (normalizedOption.length === 0) {
                issues.push({
                    path: optionPath,
                    message: 'Options cannot be empty.',
                });
            } else if (normalizedOption.length > MAX_OPTION_LENGTH) {
                issues.push({
                    path: optionPath,
                    message: `Options must be at most ${MAX_OPTION_LENGTH} characters.`,
                });
            }

            const comparableOption = normalizedOption.toLowerCase();
            if (seenOptions.has(comparableOption)) {
                issues.push({
                    path: optionPath,
                    message: 'Options must be unique.',
                });
            }
            seenOptions.add(comparableOption);
        });
    });

    return issues;
}
