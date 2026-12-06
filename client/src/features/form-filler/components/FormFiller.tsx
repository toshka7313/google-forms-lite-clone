import { Button } from '../../../shared/ui/Button';
import { LinkButton } from '../../../shared/ui/LinkButton';
import { PageLayout } from '../../../shared/ui/PageLayout';
import { Spinner } from '../../../shared/ui/Spinner';
import type { FormFillerStatus } from '../hooks/useFormFiller';
import { QuestionField } from './QuestionField';
import { SubmitFeedback } from './SubmitFeedback';
import styles from './FormFiller.module.css';

interface FormFillerProps {
    state: FormFillerStatus;
}

function isReadyState(
    state: FormFillerStatus,
): state is Extract<FormFillerStatus, { status: 'ready' }> {
    return state.status === 'ready';
}

export function FormFiller({ state }: FormFillerProps) {
    if (state.status === 'loading') {
        return (
            <PageLayout title="Loading form">
                <Spinner label="Loading form" />
            </PageLayout>
        );
    }

    if (state.status === 'error') {
        return (
            <PageLayout title="Could not load form">
                <section className={styles.error} role="alert">
                    <p>{state.message}</p>
                    <LinkButton to="/" variant="secondary">
                        Back to forms
                    </LinkButton>
                </section>
            </PageLayout>
        );
    }

    if (state.status === 'notFound') {
        return (
            <PageLayout title="Form not found">
                <p>This form may have been removed or the link is incorrect.</p>
                <LinkButton to="/" variant="secondary">
                    Back to forms
                </LinkButton>
            </PageLayout>
        );
    }

    if (!isReadyState(state)) {
        return null;
    }

    const { form } = state;
    return (
        <PageLayout title={form.title}>
            {form.description && (
                <p className={styles.description}>{form.description}</p>
            )}
            {state.submitState === 'success' ? (
                <SubmitFeedback
                    onSubmitAnother={state.submitAnotherResponse}
                    state="success"
                />
            ) : (
                <form
                    className={styles.form}
                    noValidate
                    onSubmit={(event) => {
                        event.preventDefault();
                        void state.submit();
                    }}
                >
                    {form.questions.map((question) => (
                        <QuestionField
                            error={state.errors[question.id]?.join(' ')}
                            key={question.id}
                            onChange={(value) =>
                                state.setQuestionValue(question.id, value)
                            }
                            onToggle={(value) =>
                                state.toggleQuestionValue(question.id, value)
                            }
                            question={question}
                            values={state.values[question.id] ?? []}
                        />
                    ))}
                    {state.submitState === 'error' && (
                        <SubmitFeedback
                            errorMessage={state.submitError}
                            onSubmitAnother={state.submitAnotherResponse}
                            state="error"
                        />
                    )}
                    <div className={styles.actions}>
                        <Button
                            disabled={state.submitState === 'submitting'}
                            type="submit"
                        >
                            {state.submitState === 'submitting'
                                ? 'Submitting…'
                                : 'Submit'}
                        </Button>
                        <LinkButton to="/" variant="secondary">
                            Back to forms
                        </LinkButton>
                    </div>
                </form>
            )}
        </PageLayout>
    );
}
