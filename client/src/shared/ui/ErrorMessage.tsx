import { Button } from './Button';
import styles from './ErrorMessage.module.css';

interface ErrorMessageProps {
    message: string;
    onRetry: () => void;
}

export function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
    return (
        <section aria-live="polite" className={styles.error} role="alert">
            <div>
                <h2>Could not load forms</h2>
                <p>{message}</p>
            </div>
            <Button onClick={onRetry} variant="secondary">
                Retry
            </Button>
        </section>
    );
}
