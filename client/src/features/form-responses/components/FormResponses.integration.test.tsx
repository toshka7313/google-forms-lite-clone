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
import { Link, MemoryRouter, Route, Routes, useParams } from 'react-router-dom';
import type { FormQuery, ResponsesQuery } from '../../../shared/api/generated';
import { store } from '../../../app/store';
import { enhancedApi } from '../../../shared/api/enhancedApi';
import { FormFiller } from '../../form-filler/components/FormFiller';
import { useFormFiller } from '../../form-filler/hooks/useFormFiller';
import { FormResponsesPage } from '../pages/FormResponsesPage';
import { useFormResponses } from '../hooks/useFormResponses';

type TestForm = NonNullable<FormQuery['form']>;
type TestResponse = ResponsesQuery['responses'][number];

const form: TestForm = {
    id: 'form-1',
    title: 'Customer feedback',
    description: null,
    createdAt: '2026-12-06T00:00:00.000Z',
    questions: [
        {
            id: 'comment-id',
            type: 'TEXT',
            title: 'Comment',
            required: true,
            options: [],
        },
    ],
};

let responses: TestResponse[] = [];
let responsesRequests = 0;

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

function readSubmittedResponse(value: Record<string, unknown>): TestResponse {
    const variables = value.variables;
    if (
        !isRecord(variables) ||
        typeof variables.formId !== 'string' ||
        !Array.isArray(variables.answers)
    ) {
        throw new Error('The response mutation variables are invalid.');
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
            throw new Error('The response mutation contains invalid answers.');
        }
        return [
            {
                questionId: answer.questionId,
                values: answer.values,
            },
        ];
    });

    return {
        id: 'response-1',
        formId: variables.formId,
        submittedAt: '2026-12-06T15:00:00.000Z',
        answers,
    };
}

const server = setupServer(
    http.post('*/graphql', async ({ request }) => {
        const value = await request.json();
        if (!isRecord(value) || typeof value.query !== 'string') {
            throw new Error('The GraphQL request is invalid.');
        }

        if (value.query.includes('mutation SubmitResponse')) {
            const response = readSubmittedResponse(value);
            responses = [...responses, response];
            return HttpResponse.json({
                data: { submitResponse: response },
            });
        }
        if (value.query.includes('query Responses')) {
            responsesRequests += 1;
            return HttpResponse.json({ data: { responses } });
        }
        return HttpResponse.json({ data: { form } });
    }),
);

function CachedResponsesProbe() {
    const result = useFormResponses('form-1');
    return (
        <output data-testid="cached-response-count">
            {result.status === 'ready'
                ? result.responses.length
                : result.status}
        </output>
    );
}

function FillerRoute() {
    const { id } = useParams();
    const filler = useFormFiller(id);

    return (
        <>
            <FormFiller state={filler} />
            {filler.status === 'ready' && (
                <Link to={`/forms/${filler.form.id}/responses`}>
                    Open responses
                </Link>
            )}
            <CachedResponsesProbe />
        </>
    );
}

function renderFlow() {
    return render(
        <Provider store={store}>
            <MemoryRouter initialEntries={['/forms/form-1/fill']}>
                <Routes>
                    <Route element={<FillerRoute />} path="/forms/:id/fill" />
                    <Route
                        element={<FormResponsesPage />}
                        path="/forms/:id/responses"
                    />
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
    responses = [];
    responsesRequests = 0;
});
afterAll(() => {
    server.close();
    vi.unstubAllGlobals();
});

describe('form responses integration', () => {
    it('shows a newly submitted response from RTK Query cache without a reload', async () => {
        renderFlow();
        expect(
            await screen.findByRole('heading', { name: 'Customer feedback' }),
        ).toBeTruthy();
        expect(
            (await screen.findByTestId('cached-response-count')).textContent,
        ).toBe('0');
        const initialResponsesRequests = responsesRequests;

        fireEvent.change(screen.getByRole('textbox', { name: /Comment/ }), {
            target: { value: 'Excellent event' },
        });
        fireEvent.click(screen.getByRole('button', { name: 'Submit' }));
        const successMessage = await screen.findByText(
            'Form submitted successfully!',
        );
        expect(successMessage.closest('[role="status"]')).toBe(
            document.activeElement,
        );
        await waitFor(() => {
            expect(
                screen.getByTestId('cached-response-count').textContent,
            ).toBe('1');
        });
        expect(responsesRequests).toBeGreaterThan(initialResponsesRequests);

        fireEvent.click(screen.getByRole('link', { name: 'Open responses' }));
        expect(
            await screen.findByRole('heading', { name: 'Response 1' }),
        ).toBeTruthy();
        await waitFor(() => {
            expect(document.activeElement).toBe(
                screen.getByRole('heading', { name: 'Customer feedback' }),
            );
        });
        expect(screen.getByText('Excellent event')).toBeTruthy();
        expect(screen.getByText('1 response')).toBeTruthy();
    });

    it('shows the empty response state and a link to fill the form', async () => {
        render(
            <Provider store={store}>
                <MemoryRouter initialEntries={['/forms/form-1/responses']}>
                    <Routes>
                        <Route
                            element={<FormResponsesPage />}
                            path="/forms/:id/responses"
                        />
                    </Routes>
                </MemoryRouter>
            </Provider>,
        );

        expect(await screen.findByText('No responses yet')).toBeTruthy();
        expect(
            screen
                .getByRole('link', { name: 'Fill out this form' })
                .getAttribute('href'),
        ).toBe('/forms/form-1/fill');
    });
});
