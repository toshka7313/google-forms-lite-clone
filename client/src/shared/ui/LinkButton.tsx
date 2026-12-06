import type { ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import type { ButtonVariant } from './Button';
import styles from './Button.module.css';

interface LinkButtonProps {
    children: ReactNode;
    className?: string;
    to: LinkProps['to'];
    variant?: ButtonVariant;
}

export function LinkButton({
    children,
    className,
    to,
    variant = 'primary',
}: LinkButtonProps) {
    const linkClassName = [styles.button, styles[variant], className]
        .filter(Boolean)
        .join(' ');

    return (
        <Link className={linkClassName} to={to}>
            {children}
        </Link>
    );
}
