import { describe, expect, it } from 'vitest';
import { createApp } from './createApp.js';

const CREATE_FORM = `
    mutation CreateForm($title: String!, $description: String, $questions: [QuestionInput!]!) {
        createForm(title: $title, description: $description, questions: $questions) {
            id
            title
            description
            createdAt
            questions { id type title required options }
        }
    }
`;

const FORMS = `
    query Forms {
        forms { id title description createdAt questions { id } }
    }
`;

const FORM = `
    query Form($id: ID!) {
        form(id: $id) {
            id
            title
            questions { id type title required options }
        }
    }
`;

const SUBMIT_RESPONSE = `
    mutation SubmitResponse($formId: ID!, $answers: [AnswerInput!]!) {
        submitResponse(formId: $formId, answers: $answers) {
            id
            formId
            submittedAt
            answers { questionId values }
        }
    }
`;

const RESPONSES = `
    query Responses($formId: ID!) {
        responses(formId: $formId) {
            id
            formId
            submittedAt
            answers { questionId values }
        }
    }
`;

type TestApp = ReturnType<typeof createApp>;

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asRecord(value: unknown): Record<string, unknown> {
    if (!isRecord(value)) {
        throw new Error('Expected an object in the GraphQL response.');
    }
    return value;
}

function getData(payload: unknown): Record<string, unknown> {
    return asRecord(asRecord(payload).data);
}

function getString(value: unknown): string {
    if (typeof value !== 'string') {
        throw new Error('Expected a string in the GraphQL response.');
    }
    return value;
}

function parseJson(text: string): unknown {
    const parsed: unknown = JSON.parse(text);
    return parsed;
}

async function execute(
    app: TestApp,
    query: string,
    variables: Record<string, unknown> = {},
): Promise<unknown> {
    const response = await app.fetch('http://localhost/graphql', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ query, variables }),
    });

    expect(response.status).toBe(200);
    return parseJson(await response.text());
}

function expectErrorCode(payload: unknown, code: string): void {
    const result = asRecord(payload);
    if (!Array.isArray(result.errors) || result.errors.length === 0) {
        throw new Error('Expected a GraphQL error response.');
    }

    const error = asRecord(result.errors[0]);
    expect(asRecord(error.extensions).code).toBe(code);
}

describe('createApp GraphQL integration', () => {
    it('creates a form, queries it, submits a response, and lists responses', async () => {
        const app = createApp();
        const createResult = await execute(app, CREATE_FORM, {
            title: 'Customer pulse',
            description: 'A short visit survey',
            questions: [
                {
                    type: 'TEXT',
                    title: 'Comment',
                    required: true,
                    options: [],
                },
                {
                    type: 'MULTIPLE_CHOICE',
                    title: 'Rating',
                    required: true,
                    options: ['Good', 'Bad'],
                },
            ],
        });
        const createdForm = asRecord(getData(createResult).createForm);
        const formId = getString(createdForm.id);
        const questions = createdForm.questions;
        if (!Array.isArray(questions)) {
            throw new Error('Expected questions in the create form result.');
        }
        const firstQuestion = asRecord(questions[0]);
        const secondQuestion = asRecord(questions[1]);
        const firstQuestionId = getString(firstQuestion.id);
        const secondQuestionId = getString(secondQuestion.id);

        expect(createdForm.title).toBe('Customer pulse');
        expect(getData(await execute(app, FORMS)).forms).toHaveLength(1);
        expect(
            asRecord(getData(await execute(app, FORM, { id: formId })).form).id,
        ).toBe(formId);

        const submitResult = await execute(app, SUBMIT_RESPONSE, {
            formId,
            answers: [
                { questionId: firstQuestionId, values: ['Helpful visit'] },
                { questionId: secondQuestionId, values: ['Good'] },
            ],
        });
        expect(asRecord(getData(submitResult).submitResponse).formId).toBe(
            formId,
        );

        const responseList = getData(
            await execute(app, RESPONSES, { formId }),
        ).responses;
        if (!Array.isArray(responseList)) {
            throw new Error('Expected responses in the query result.');
        }
        expect(responseList).toHaveLength(1);
        expect(asRecord(responseList[0]).formId).toBe(formId);
    });

    it('returns null for an unknown form query and NOT_FOUND for response queries', async () => {
        const app = createApp();

        expect(
            getData(await execute(app, FORM, { id: 'missing' })).form,
        ).toBeNull();
        expectErrorCode(
            await execute(app, RESPONSES, { formId: 'missing' }),
            'NOT_FOUND',
        );
        expectErrorCode(
            await execute(app, SUBMIT_RESPONSE, {
                formId: 'missing',
                answers: [],
            }),
            'NOT_FOUND',
        );
    });

    it('returns BAD_USER_INPUT issues for invalid question input', async () => {
        const app = createApp();
        const result = await execute(app, CREATE_FORM, {
            title: 'Invalid form',
            questions: [
                {
                    type: 'CHECKBOX',
                    title: 'Pick one',
                    required: false,
                    options: ['Only one'],
                },
            ],
        });

        expectErrorCode(result, 'BAD_USER_INPUT');
        const errors = asRecord(result).errors;
        if (!Array.isArray(errors)) {
            throw new Error('Expected GraphQL errors.');
        }
        expect(
            Array.isArray(asRecord(asRecord(errors[0]).extensions).issues),
        ).toBe(true);
    });

    it('returns BAD_USER_INPUT issues for invalid answers', async () => {
        const app = createApp();
        const createResult = await execute(app, CREATE_FORM, {
            title: 'Required question',
            questions: [
                { type: 'TEXT', title: 'Answer', required: true, options: [] },
            ],
        });
        const createdForm = asRecord(getData(createResult).createForm);
        const questions = createdForm.questions;
        if (!Array.isArray(questions)) {
            throw new Error('Expected questions in the create form result.');
        }
        const questionId = getString(asRecord(questions[0]).id);

        const result = await execute(app, SUBMIT_RESPONSE, {
            formId: getString(createdForm.id),
            answers: [{ questionId, values: [] }],
        });

        expectErrorCode(result, 'BAD_USER_INPUT');
        const errors = asRecord(result).errors;
        if (!Array.isArray(errors)) {
            throw new Error('Expected GraphQL errors.');
        }
        expect(
            Array.isArray(asRecord(asRecord(errors[0]).extensions).issues),
        ).toBe(true);
    });

    it('creates a fresh in-memory store for each app instance', async () => {
        const firstApp = createApp();
        await execute(firstApp, CREATE_FORM, {
            title: 'Local form',
            questions: [{ type: 'TEXT', title: 'Prompt', options: [] }],
        });

        const secondApp = createApp();
        expect(getData(await execute(secondApp, FORMS)).forms).toEqual([]);
    });
});
