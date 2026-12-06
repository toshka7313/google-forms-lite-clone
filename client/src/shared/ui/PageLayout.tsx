import { useEffect, useRef, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import styles from './PageLayout.module.css';

interface PageLayoutProps {
    children: ReactNode;
    headerAction?: ReactNode;
    title: string;
}

export function PageLayout({ children, headerAction, title }: PageLayoutProps) {
    const location = useLocation();
    const titleRef = useRef<HTMLHeadingElement>(null);

    useEffect(() => {
        titleRef.current?.focus();
    }, [location.key]);

    return (
        <div className={styles.layout}>
            <header className={styles.header}>
                <div className={styles.headerInner}>
                    <Link
                        aria-label="Forms Lite home"
                        className={styles.brand}
                        to="/"
                    >
                        <span aria-hidden="true" className={styles.brandMark}>
                            F
                        </span>
                        Forms Lite
                    </Link>
                </div>
            </header>
            <main className={styles.main}>
                <div className={styles.titleRow}>
                    <h1 ref={titleRef} tabIndex={-1}>
                        {title}
                    </h1>
                    {headerAction && (
                        <nav aria-label="Page actions">{headerAction}</nav>
                    )}
                </div>
                {children}
            </main>
        </div>
    );
}
