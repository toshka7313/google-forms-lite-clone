import type { ResponseView } from '../services/buildResponseViews';
import styles from './ResponseCard.module.css';

interface ResponseCardProps {
    index: number;
    response: ResponseView;
}

export function ResponseCard({ index, response }: ResponseCardProps) {
    const headingId = `response-${response.id}-heading`;

    return (
        <article aria-labelledby={headingId} className={styles.card}>
            <header className={styles.header}>
                <h2 id={headingId}>Response {index + 1}</h2>
                <p>Submitted {response.submittedAt}</p>
            </header>
            <dl className={styles.answers}>
                {response.answers.map((answer) => (
                    <div className={styles.answer} key={answer.questionId}>
                        <dt>{answer.questionTitle}</dt>
                        <dd>{answer.value}</dd>
                    </div>
                ))}
            </dl>
        </article>
    );
}
