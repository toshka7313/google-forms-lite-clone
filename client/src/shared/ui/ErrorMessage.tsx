import { Button } from './Button';
import styles from './ErrorMessage.module.css';

interface ErrorMessageProps {
    message: string;
    onRetry: () => void;
    title?: string;
}

export function ErrorMessage({
    message,
    onRetry,
    title = 'Could not load forms',
}: ErrorMessageProps) {
    return (
        <section aria-live="polite" className={styles.error} role="alert">
            <div>
                <h2>{title}</h2>
                <p>{message}</p>
            </div>
            <Button onClick={onRetry} variant="secondary">
                Retry
            </Button>
        </section>
    );
}
