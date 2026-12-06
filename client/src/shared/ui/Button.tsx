import type { ButtonHTMLAttributes } from 'react';
import styles from './Button.module.css';

export type ButtonVariant = 'primary' | 'secondary';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
}

export function Button({
    children,
    className,
    variant = 'primary',
    ...props
}: ButtonProps) {
    const buttonClassName = [styles.button, styles[variant], className]
        .filter(Boolean)
        .join(' ');

    return (
        <button className={buttonClassName} type="button" {...props}>
            {children}
        </button>
    );
}
