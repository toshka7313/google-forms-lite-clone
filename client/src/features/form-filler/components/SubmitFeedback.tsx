import { useEffect, useRef } from 'react';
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
    const feedbackRef = useRef<HTMLElement>(null);

    useEffect(() => {
        feedbackRef.current?.focus();
    }, []);

    if (state === 'success') {
        return (
            <section
                aria-live="polite"
                className={styles.feedback}
                ref={feedbackRef}
                role="status"
                tabIndex={-1}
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
        <section
            aria-live="polite"
            className={styles.error}
            ref={feedbackRef}
            role="status"
            tabIndex={-1}
        >
            <p>{errorMessage ?? 'Your response could not be submitted.'}</p>
        </section>
    );
}
