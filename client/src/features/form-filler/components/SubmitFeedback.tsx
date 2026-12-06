import { LinkButton } from '../../../shared/ui/LinkButton';
import { Button } from '../../../shared/ui/Button';
import styles from './SubmitFeedback.module.css';

interface SubmitFeedbackProps {
    onSubmitAnother: () => void;
    state: 'success' | 'error';
    errorMessage?: string | null;
}

export function SubmitFeedback({
    errorMessage,
    onSubmitAnother,
    state,
}: SubmitFeedbackProps) {
    if (state === 'success') {
        return (
            <section
                aria-live="polite"
                className={styles.feedback}
                role="status"
            >
                <p>Form submitted successfully!</p>
                <div className={styles.actions}>
                    <Button onClick={onSubmitAnother} variant="secondary">
                        Submit another response
                    </Button>
                    <LinkButton to="/">Back to forms</LinkButton>
                </div>
            </section>
        );
    }

    return (
        <section aria-live="polite" className={styles.error} role="status">
            <p>{errorMessage ?? 'Your response could not be submitted.'}</p>
        </section>
    );
}
