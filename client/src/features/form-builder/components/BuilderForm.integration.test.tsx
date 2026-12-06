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
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { store } from '../../../app/store';
import { HomePage } from '../../../pages/HomePage';
import { BuilderForm } from './BuilderForm';
import { useFormBuilder } from '../hooks/useFormBuilder';

let submittedVariables: Record<string, unknown> | undefined;

interface QuestionVariables {
    title: string;
    type: string;
    required: boolean;
    options?: string[];
}

interface CreateFormVariables {
    title: string;
    description: string | null;
    questions: QuestionVariables[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

function isQuestionVariables(value: unknown): value is QuestionVariables {
    return (
        isRecord(value) &&
        typeof value.title === 'string' &&
        typeof value.type === 'string' &&
        typeof value.required === 'boolean' &&
        (value.options === undefined ||
            (Array.isArray(value.options) &&
                value.options.every(
                    (option: unknown) => typeof option === 'string',
                )))
    );
}

function getCreateFormVariables(
    value: Record<string, unknown>,
): CreateFormVariables {
    const raw = value.variables;
    if (!isRecord(raw)) {
        throw new Error('The create-form request has no variables.');
    }

    const { title, description, questions } = raw;
    if (
        typeof title !== 'string' ||
        (description !== null && typeof description !== 'string') ||
        !Array.isArray(questions) ||
        !questions.every(isQuestionVariables)
    ) {
        throw new Error('The create-form request variables are invalid.');
    }

    return { title, description, questions };
}

const server = setupServer(
    http.post('*/graphql', async ({ request }) => {
        const value = await request.json();
        if (!isRecord(value)) {
            throw new Error('The GraphQL request body is invalid.');
        }

        if (value.operationName === 'CreateForm') {
            const variables = getCreateFormVariables(value);
            submittedVariables = {
                title: variables.title,
                description: variables.description,
                questions: variables.questions,
            };
            return HttpResponse.json({
                data: {
                    createForm: {
                        id: 'form-1',
                        title: variables.title,
                        description: variables.description,
                        createdAt: '2026-12-06T00:00:00.000Z',
                        questions: variables.questions.map(
                            (question, index) => ({
                                id: `question-${index}`,
                                ...question,
                                options: question.options ?? [],
                            }),
                        ),
                    },
                },
            });
        }

        return HttpResponse.json({
            data: {
                forms: [
                    {
                        id: 'form-1',
                        title: 'Feedback form',
                        description: 'Please share feedback.',
                        createdAt: '2026-12-06T00:00:00.000Z',
                        questions: [{ id: 'question-0' }],
                    },
                ],
            },
        });
    }),
);

function BuilderRoute() {
    const builder = useFormBuilder();
    return (
        <BuilderForm
            canSubmit={builder.canSubmit}
            draft={builder.draft}
            errorsByPath={builder.errorsByPath}
            handlers={builder.handlers}
            isSaving={builder.isSaving}
            saveHint={builder.saveHint}
            onSubmit={() => void builder.submit()}
            submitError={builder.submitError}
        />
    );
}

function renderBuilder() {
    return render(
        <Provider store={store}>
            <MemoryRouter initialEntries={['/forms/new']}>
                <Routes>
                    <Route element={<BuilderRoute />} path="/forms/new" />
                    <Route element={<HomePage />} path="/" />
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
    store.dispatch({ type: 'formBuilder/reset' });
    submittedVariables = undefined;
});
afterAll(() => {
    server.close();
    vi.unstubAllGlobals();
});

describe('form builder integration', () => {
    it('blocks invalid drafts, displays errors, and submits valid mutation variables', async () => {
        renderBuilder();

        expect(
            screen
                .getByRole('button', { name: 'Save form' })
                .hasAttribute('disabled'),
        ).toBe(true);
        expect(
            screen.getByText(
                'Add a title and at least one valid question to save',
            ),
        ).toBeTruthy();
        expect(submittedVariables).toBeUndefined();

        fireEvent.change(screen.getByLabelText('Form title'), {
            target: { value: ' ' },
        });
        expect(
            await screen.findByText('Title is required.'),
        ).toBeTruthy();
        expect(
            screen
                .getByRole('button', { name: 'Save form' })
                .hasAttribute('disabled'),
        ).toBe(true);

        fireEvent.change(screen.getByLabelText('Form title'), {
            target: { value: '  Feedback form  ' },
        });
        fireEvent.change(screen.getByLabelText('Description'), {
            target: { value: '  Please share feedback.  ' },
        });
        fireEvent.change(screen.getByLabelText('Question type'), {
            target: { value: 'MULTIPLE_CHOICE' },
        });
        fireEvent.click(screen.getByRole('button', { name: 'Add question' }));
        fireEvent.change(screen.getByLabelText('Question'), {
            target: { value: '  How was your visit?  ' },
        });
        fireEvent.change(screen.getByLabelText('Option 1'), {
            target: { value: '  Great  ' },
        });
        fireEvent.change(screen.getByLabelText('Option 2'), {
            target: { value: 'Okay' },
        });
        fireEvent.click(screen.getByLabelText('Required question'));
        expect(
            screen
                .getByRole('button', { name: 'Save form' })
                .hasAttribute('disabled'),
        ).toBe(false);
        fireEvent.click(screen.getByRole('button', { name: 'Save form' }));

        await waitFor(() => {
            expect(submittedVariables).toEqual({
                title: 'Feedback form',
                description: 'Please share feedback.',
                questions: [
                    {
                        title: 'How was your visit?',
                        type: 'MULTIPLE_CHOICE',
                        required: true,
                        options: ['Great', 'Okay'],
                    },
                ],
            });
        });
        expect(
            await screen.findByRole('heading', { name: 'Feedback form' }),
        ).toBeTruthy();
    });

    it('shows a readable server validation error', async () => {
        server.use(
            http.post('*/graphql', () =>
                HttpResponse.json({
                    errors: [
                        {
                            message: 'Invalid form',
                            extensions: {
                                code: 'BAD_USER_INPUT',
                                issues: [
                                    {
                                        path: 'title',
                                        message: 'Server rejected this title.',
                                    },
                                ],
                            },
                        },
                    ],
                }),
            ),
        );
        renderBuilder();

        fireEvent.change(screen.getByLabelText('Form title'), {
            target: { value: 'Feedback form' },
        });
        fireEvent.click(screen.getByRole('button', { name: 'Add question' }));
        fireEvent.change(screen.getByLabelText('Question'), {
            target: { value: 'How was your visit?' },
        });
        fireEvent.click(screen.getByRole('button', { name: 'Save form' }));

        expect(
            await screen.findByText('title: Server rejected this title.'),
        ).toBeTruthy();
    });
});
