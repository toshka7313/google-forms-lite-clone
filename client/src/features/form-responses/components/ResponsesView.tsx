import { EmptyState } from '../../../shared/ui/EmptyState';
import { LinkButton } from '../../../shared/ui/LinkButton';
import { PageLayout } from '../../../shared/ui/PageLayout';
import { Spinner } from '../../../shared/ui/Spinner';
import { Button } from '../../../shared/ui/Button';
import type { FormResponsesStatus } from '../hooks/useFormResponses';
import { ResponseCard } from './ResponseCard';
import styles from './ResponsesView.module.css';

interface ResponsesViewProps {
    state: FormResponsesStatus;
}

function PageActions({ formId }: { formId: string }) {
    return (
        <div className={styles.pageActions}>
            <LinkButton to={`/forms/${formId}/fill`} variant="secondary">
                View form
            </LinkButton>
            <LinkButton to="/" variant="secondary">
                Back to forms
            </LinkButton>
        </div>
    );
}

export function ResponsesView({ state }: ResponsesViewProps) {
    if (state.status === 'loading') {
        return (
            <PageLayout title="Loading responses">
                <div className={styles.loading}>
                    <Spinner label="Loading responses" />
                </div>
            </PageLayout>
        );
    }

    if (state.status === 'error') {
        return (
            <PageLayout title="Could not load responses">
                <section className={styles.error} role="alert">
                    <p>{state.message}</p>
                    <Button onClick={state.retry} variant="secondary">
                        Retry
                    </Button>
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

    return (
        <PageLayout
            headerAction={<PageActions formId={state.form.id} />}
            title={state.form.title}
        >
            <p className={styles.count}>
                {state.responses.length}{' '}
                {state.responses.length === 1 ? 'response' : 'responses'}
            </p>
            {state.isEmpty ? (
                <EmptyState
                    action={
                        <LinkButton to={`/forms/${state.form.id}/fill`}>
                            Fill out this form
                        </LinkButton>
                    }
                    description="Submitted responses will appear here."
                    title="No responses yet"
                />
            ) : (
                <ol className={styles.list}>
                    {state.responses.map((response, index) => (
                        <li key={response.id}>
                            <ResponseCard index={index} response={response} />
                        </li>
                    ))}
                </ol>
            )}
        </PageLayout>
    );
}
