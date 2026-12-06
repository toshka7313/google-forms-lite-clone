import styles from './RequiredIndicator.module.css';

interface RequiredIndicatorProps {
    required: boolean;
}

export function RequiredIndicator({ required }: RequiredIndicatorProps) {
    if (!required) {
        return null;
    }

    return (
        <>
            <span aria-hidden="true" className={styles.asterisk}>
                *
            </span>
            <span className={styles.visuallyHidden}> (required)</span>
        </>
    );
}
