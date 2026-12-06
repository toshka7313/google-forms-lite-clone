// @vitest-environment jsdom
import {
    cleanup,
    fireEvent,
    render,
    screen,
    waitFor,
} from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { setupServer } from 'msw/node';
import {
    afterAll,
    afterEach,
    beforeAll,
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes, useParams } from 'react-router-dom';
import type { FormQuery } from '../../../shared/api/generated';
import { store } from '../../../app/store';
import { enhancedApi } from '../../../shared/api/enhancedApi';
import { FormFiller } from './FormFiller';
import { useFormFiller } from '../hooks/useFormFiller';

type TestForm = NonNullable<FormQuery['form']>;

const form: TestForm = {
    id: 'form-123',
    title: 'Event feedback',
    description: 'Tell us about your experience.',
    createdAt: '2026-12-06T00:00:00.000Z',
    questions: [
        {
            id: 'name-id',
            type: 'TEXT',
            title: 'Your name',
            required: true,
            options: [],
        },
        {
            id: 'rating-id',
            type: 'MULTIPLE_CHOICE',
            title: 'Rating',
            required: true,
            options: ['Great', 'Okay'],
        },
        {
            id: 'topics-id',
            type: 'CHECKBOX',
            title: 'Topics',
            required: true,
            options: ['Talks', 'Food'],
        },
        {
            id: 'date-id',
            type: 'DATE',
            title: 'Event date',
            required: true,
            options: [],
        },
    ],
};

interface SubmitVariables {
    formId: string;
    answers: Array<{ questionId: string; values: string[] }>;
}

let submittedVariables: SubmitVariables | undefined;

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

function readSubmitVariables(value: Record<string, unknown>): SubmitVariables {
    const variables = value.variables;
    if (!isRecord(variables) || !Array.isArray(variables.answers)) {
        throw new Error('The submit request variables are invalid.');
    }

    const answers = variables.answers.flatMap((answer: unknown) => {
        if (
            !isRecord(answer) ||
            typeof answer.questionId !== 'string' ||
            !Array.isArray(answer.values) ||
            !answer.values.every(
                (answerValue: unknown) => typeof answerValue === 'string',
            )
        ) {
            throw new Error('The submit request contains an invalid answer.');
        }
        return [
            {
                questionId: answer.questionId,
                values: answer.values,
            },
        ];
    });

    if (typeof variables.formId !== 'string') {
        throw new Error('The submit request has no form ID.');
    }

    return { formId: variables.formId, answers };
}

const server = setupServer(
    http.post('*/graphql', async ({ request }) => {
        const value = await request.json();
        if (!isRecord(value) || typeof value.query !== 'string') {
            throw new Error('The GraphQL request body is invalid.');
        }

        if (value.query.includes('mutation SubmitResponse')) {
            const variables = readSubmitVariables(value);
            submittedVariables = variables;
            return HttpResponse.json({
                data: {
                    submitResponse: {
                        id: 'response-1',
                        formId: variables.formId,
                        submittedAt: '2026-12-06T00:00:00.000Z',
                        answers: variables.answers,
                    },
                },
            });
        }

        return HttpResponse.json({ data: { form } });
    }),
);

function FillerRoute() {
    const { id } = useParams();
    return <FormFiller state={useFormFiller(id)} />;
}

function renderFiller() {
    return render(
        <Provider store={store}>
            <MemoryRouter initialEntries={['/forms/form-123/fill']}>
                <Routes>
                    <Route element={<FillerRoute />} path="/forms/:id/fill" />
                </Routes>
            </MemoryRouter>
        </Provider>,
    );
}

const originalFetch = globalThis.fetch;
beforeAll(() => {
    vi.stubGlobal('fetch', (input: RequestInfo | URL, init?: RequestInit) =>
        originalFetch(
            new URL(
                typeof input === 'string'
                    ? input
                    : input instanceof URL
                      ? input.href
                      : input.url,
                window.location.origin,
            ),
            init,
        ),
    );
    server.listen({ onUnhandledRequest: 'error' });
});
afterEach(() => {
    cleanup();
    server.resetHandlers();
    store.dispatch(enhancedApi.util.resetApiState());
    store.dispatch({ type: 'formFiller/reset' });
    submittedVariables = undefined;
});
afterAll(() => {
    server.close();
    vi.unstubAllGlobals();
});

describe('form filler integration', () => {
    it('shows not found without retry for a missing form', async () => {
        server.use(
            http.post('*/graphql', () =>
                HttpResponse.json({
                    data: { form: null },
                }),
            ),
        );

        renderFiller();

        expect(
            await screen.findByRole('heading', { name: 'Form not found' }),
        ).toBeTruthy();
        expect(
            screen.queryByRole('button', { name: 'Retry' }),
        ).toBeNull();
    });

    it('recovers from a network error when Retry is clicked', async () => {
        let formRequests = 0;
        server.use(
            http.post('*/graphql', async ({ request }) => {
                const value = await request.json();
                if (!isRecord(value) || typeof value.query !== 'string') {
                    throw new Error('The GraphQL request body is invalid.');
                }
                if (value.query.includes('query Form')) {
                    formRequests += 1;
                    if (formRequests === 1) {
                        return HttpResponse.error();
                    }
                    return HttpResponse.json({ data: { form } });
                }
                return HttpResponse.json({ data: { form } });
            }),
        );

        renderFiller();

        expect(
            await screen.findByRole('heading', {
                name: 'Could not load form',
                level: 1,
            }),
        ).toBeTruthy();
        fireEvent.click(screen.getByRole('button', { name: 'Retry' }));

        expect(
            await screen.findByRole('heading', { name: 'Event feedback' }),
        ).toBeTruthy();
        expect(formRequests).toBe(2);
    });

    it('validates required answers and successfully submits all field types', async () => {
        renderFiller();

        expect(
            await screen.findByRole('heading', { name: 'Event feedback' }),
        ).toBeTruthy();
        fireEvent.click(screen.getByRole('button', { name: 'Submit' }));
        expect(
            await screen.findAllByText('A non-empty answer is required.'),
        ).toHaveLength(4);
        expect(
            screen
                .getByRole('textbox', { name: /Your name/ })
                .getAttribute('aria-invalid'),
        ).toBe('true');
        expect(
            screen
                .getByRole('radiogroup', { name: /Rating/ })
                .getAttribute('aria-invalid'),
        ).toBe('true');
        expect(
            screen
                .getByRole('group', { name: /Topics/ })
                .getAttribute('aria-invalid'),
        ).toBe('true');
        expect(submittedVariables).toBeUndefined();

        fireEvent.change(screen.getByRole('textbox', { name: /Your name/ }), {
            target: { value: 'Taylor' },
        });
        fireEvent.click(screen.getByRole('radio', { name: 'Great' }));
        fireEvent.click(screen.getByRole('checkbox', { name: 'Talks' }));
        fireEvent.change(screen.getByLabelText(/Event date/), {
            target: { value: '2026-12-06' },
        });
        fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

        await waitFor(() => {
            expect(submittedVariables).toEqual({
                formId: 'form-123',
                answers: [
                    { questionId: 'name-id', values: ['Taylor'] },
                    { questionId: 'rating-id', values: ['Great'] },
                    { questionId: 'topics-id', values: ['Talks'] },
                    { questionId: 'date-id', values: ['2026-12-06'] },
                ],
            });
        });
        expect((await screen.findByRole('status')).textContent).toContain(
            'Form submitted successfully!',
        );
        fireEvent.click(
            screen.getByRole('button', { name: 'Submit another response' }),
        );
        expect(
            screen.getByRole('textbox', { name: /Your name/ }),
        ).toMatchObject({ value: '' });
    });

    it('shows server BAD_USER_INPUT issues and preserves entered values', async () => {
        server.use(
            http.post('*/graphql', async ({ request }) => {
                const value = await request.json();
                if (!isRecord(value) || typeof value.query !== 'string') {
                    throw new Error('The GraphQL request body is invalid.');
                }
                if (value.query.includes('mutation SubmitResponse')) {
                    return HttpResponse.json({
                        errors: [
                            {
                                message: 'Invalid response',
                                extensions: {
                                    code: 'BAD_USER_INPUT',
                                    issues: [
                                        {
                                            path: 'answers',
                                            message:
                                                'A server-side answer is invalid.',
                                        },
                                    ],
                                },
                            },
                        ],
                    });
                }
                return HttpResponse.json({ data: { form } });
            }),
        );
        renderFiller();

        const nameInput = await screen.findByRole('textbox', {
            name: /Your name/,
        });
        fireEvent.change(nameInput, { target: { value: 'Taylor' } });
        fireEvent.click(screen.getByRole('radio', { name: 'Okay' }));
        fireEvent.click(screen.getByRole('checkbox', { name: 'Food' }));
        fireEvent.change(screen.getByLabelText(/Event date/), {
            target: { value: '2026-12-06' },
        });
        fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

        expect(
            await screen.findByText('answers: A server-side answer is invalid.'),
        ).toBeTruthy();
        expect(
            screen.getByRole('textbox', { name: /Your name/ }),
        ).toMatchObject({ value: 'Taylor' });
    });

    it('shows server errors and preserves entered values', async () => {
        server.use(
            http.post('*/graphql', async ({ request }) => {
                const value = await request.json();
                if (!isRecord(value) || typeof value.query !== 'string') {
                    throw new Error('The GraphQL request body is invalid.');
                }
                if (value.query.includes('mutation SubmitResponse')) {
                    return HttpResponse.json({
                        errors: [{ message: 'Response rejected by server.' }],
                    });
                }
                return HttpResponse.json({ data: { form } });
            }),
        );
        renderFiller();

        fireEvent.change(
            await screen.findByRole('textbox', { name: /Your name/ }),
            { target: { value: 'Taylor' } },
        );
        fireEvent.click(screen.getByRole('radio', { name: 'Okay' }));
        fireEvent.click(screen.getByRole('checkbox', { name: 'Food' }));
        fireEvent.change(screen.getByLabelText(/Event date/), {
            target: { value: '2026-12-06' },
        });
        fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

        expect(
            await screen.findByText('Response rejected by server.'),
        ).toBeTruthy();
        expect(
            screen.getByRole('textbox', { name: /Your name/ }),
        ).toMatchObject({ value: 'Taylor' });
        expect(screen.getByRole('radio', { name: 'Okay' })).toMatchObject({
            checked: true,
        });
        expect(screen.getByRole('checkbox', { name: 'Food' })).toMatchObject({
            checked: true,
        });
        expect(screen.getByLabelText(/Event date/)).toMatchObject({
            value: '2026-12-06',
        });
    });
});
