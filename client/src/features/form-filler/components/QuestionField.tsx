import type { FormFieldsFragment } from '../../../shared/api/generated';
import { RequiredIndicator } from '../../../shared/ui/RequiredIndicator';
import styles from './QuestionField.module.css';

type FormQuestion = FormFieldsFragment['questions'][number];

interface QuestionFieldProps {
    error?: string;
    onChange: (value: string) => void;
    onToggle: (value: string) => void;
    question: FormQuestion;
    values: string[];
}

export function QuestionField({
    error,
    onChange,
    onToggle,
    question,
    values,
}: QuestionFieldProps) {
    const errorId = `${question.id}-error`;
    switch (question.type) {
        case 'TEXT':
            return (
                <div className={styles.field}>
                    <label className={styles.label} htmlFor={question.id}>
                        {question.title}
                        <RequiredIndicator required={question.required} />
                    </label>
                    <input
                        aria-describedby={error ? errorId : undefined}
                        aria-invalid={Boolean(error)}
                        className={styles.input}
                        id={question.id}
                        onChange={(event) =>
                            onChange(event.currentTarget.value)
                        }
                        required={question.required}
                        type="text"
                        value={values[0] ?? ''}
                    />
                    {error && (
                        <p className={styles.error} id={errorId}>
                            {error}
                        </p>
                    )}
                </div>
            );
        case 'MULTIPLE_CHOICE':
            return (
                <fieldset
                    aria-describedby={error ? errorId : undefined}
                    aria-invalid={Boolean(error)}
                    aria-required={question.required}
                    className={styles.group}
                    role="radiogroup"
                >
                    <legend>
                        {question.title}
                        <RequiredIndicator required={question.required} />
                    </legend>
                    {question.options.map((option, index) => {
                        const optionId = `${question.id}-option-${index}`;
                        return (
                            <label
                                className={styles.choice}
                                htmlFor={optionId}
                                key={optionId}
                            >
                                <input
                                    checked={values[0] === option}
                                    id={optionId}
                                    name={question.id}
                                    onChange={() => onChange(option)}
                                    required={question.required}
                                    type="radio"
                                    value={option}
                                />
                                {option}
                            </label>
                        );
                    })}
                    {error && (
                        <p className={styles.error} id={errorId}>
                            {error}
                        </p>
                    )}
                </fieldset>
            );
        case 'CHECKBOX':
            return (
                <fieldset
                    aria-describedby={error ? errorId : undefined}
                    aria-invalid={Boolean(error)}
                    className={styles.group}
                >
                    <legend>
                        {question.title}
                        <RequiredIndicator required={question.required} />
                    </legend>
                    {question.options.map((option, index) => {
                        const optionId = `${question.id}-option-${index}`;
                        return (
                            <label
                                className={styles.choice}
                                htmlFor={optionId}
                                key={optionId}
                            >
                                <input
                                    checked={values.includes(option)}
                                    id={optionId}
                                    onChange={() => onToggle(option)}
                                    type="checkbox"
                                    value={option}
                                />
                                {option}
                            </label>
                        );
                    })}
                    {error && (
                        <p className={styles.error} id={errorId}>
                            {error}
                        </p>
                    )}
                </fieldset>
            );
        case 'DATE':
            return (
                <div className={styles.field}>
                    <label className={styles.label} htmlFor={question.id}>
                        {question.title}
                        <RequiredIndicator required={question.required} />
                    </label>
                    <input
                        aria-describedby={error ? errorId : undefined}
                        aria-invalid={Boolean(error)}
                        className={styles.input}
                        id={question.id}
                        onChange={(event) =>
                            onChange(event.currentTarget.value)
                        }
                        required={question.required}
                        type="date"
                        value={values[0] ?? ''}
                    />
                    {error && (
                        <p className={styles.error} id={errorId}>
                            {error}
                        </p>
                    )}
                </div>
            );
        default: {
            const exhaustiveCheck: never = question.type;
            return exhaustiveCheck;
        }
    }
}
