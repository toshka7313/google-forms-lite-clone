import { FormCard } from './FormCard';
import { EmptyState } from '../../../shared/ui/EmptyState';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { LinkButton } from '../../../shared/ui/LinkButton';
import { Spinner } from '../../../shared/ui/Spinner';
import type { FormsListState } from '../types';
import styles from './FormsList.module.css';

interface FormsListProps {
    state: FormsListState;
}

export function FormsList({ state }: FormsListProps) {
    switch (state.status) {
        case 'loading':
            return <Spinner label="Loading forms" />;
        case 'error':
            return (
                <ErrorMessage message={state.message} onRetry={state.refetch} />
            );
        case 'empty':
            return (
                <EmptyState
                    action={
                        <LinkButton to="/forms/new">
                            Create your first form
                        </LinkButton>
                    }
                    description="Your forms will appear here. Start with a new form to collect responses."
                    title="No forms yet"
                />
            );
        case 'ready':
            return (
                <ul className={styles.list}>
                    {state.forms.map((form) => (
                        <li key={form.id}>
                            <FormCard form={form} />
                        </li>
                    ))}
                </ul>
            );
    }
}
