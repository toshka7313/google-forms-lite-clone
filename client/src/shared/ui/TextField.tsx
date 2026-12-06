import type { InputHTMLAttributes } from 'react';
import styles from './FormControls.module.css';

interface TextFieldProps extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'onChange'
> {
    error?: string;
    label: string;
    onChange: (value: string) => void;
}

export function TextField({
    error,
    id,
    label,
    onChange,
    ...props
}: TextFieldProps) {
    const fieldId = id ?? label.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const errorId = `${fieldId}-error`;

    return (
        <div className={styles.field}>
            <label className={styles.label} htmlFor={fieldId}>
                {label}
            </label>
            <input
                aria-describedby={error ? errorId : undefined}
                aria-invalid={Boolean(error)}
                className={styles.control}
                id={fieldId}
                onChange={(event) => onChange(event.currentTarget.value)}
                {...props}
            />
            {error && (
                <p className={styles.error} id={errorId}>
                    {error}
                </p>
            )}
        </div>
    );
}
