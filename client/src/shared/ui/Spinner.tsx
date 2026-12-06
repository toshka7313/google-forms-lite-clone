import styles from './Spinner.module.css';

interface SpinnerProps {
    label?: string;
}

export function Spinner({ label = 'Loading' }: SpinnerProps) {
    return (
        <div aria-label={label} className={styles.spinner} role="status">
            <span aria-hidden="true" className={styles.ring} />
            <span>{label}</span>
        </div>
    );
}
