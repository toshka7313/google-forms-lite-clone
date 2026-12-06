import type { FormListItem } from '../types';
import { formatDate } from '../../../shared/lib/formatDate';
import { LinkButton } from '../../../shared/ui/LinkButton';
import styles from './FormCard.module.css';

interface FormCardProps {
    form: FormListItem;
}

export function FormCard({ form }: FormCardProps) {
    return (
        <article className={styles.card}>
            <div className={styles.details}>
                <h2>{form.title}</h2>
                {form.description !== null && form.description.length > 0 && (
                    <p className={styles.description}>{form.description}</p>
                )}
                <div className={styles.metadata}>
                    <span>Created {formatDate(form.createdAt)}</span>
                    <span>
                        {form.questions.length}{' '}
                        {form.questions.length === 1 ? 'question' : 'questions'}
                    </span>
                </div>
            </div>
            <div className={styles.actions}>
                <LinkButton to={`/forms/${form.id}/fill`}>View Form</LinkButton>
                <LinkButton
                    to={`/forms/${form.id}/responses`}
                    variant="secondary"
                >
                    View Responses
                </LinkButton>
            </div>
        </article>
    );
}
