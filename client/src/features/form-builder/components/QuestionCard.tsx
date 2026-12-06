import { MAX_QUESTION_TITLE_LENGTH } from '@forms/shared';
import type { ValidationIssue } from '@forms/shared';
import { Button } from '../../../shared/ui/Button';
import { Checkbox } from '../../../shared/ui/Checkbox';
import { TextField } from '../../../shared/ui/TextField';
import type { QuestionDraft } from '../slice/formBuilderSlice';
import { OptionsEditor } from './OptionsEditor';
import { QuestionTypeSelect } from './QuestionTypeSelect';
import styles from './QuestionCard.module.css';

interface QuestionCardProps {
    errors: ValidationIssue[];
    index: number;
    onMove: (direction: 'up' | 'down') => void;
    onRemove: () => void;
    onRequiredChange: () => void;
    onTitleChange: (title: string) => void;
    onTypeChange: (type: QuestionDraft['type']) => void;
    onOptionAdd: () => void;
    onOptionChange: (index: number, value: string) => void;
    onOptionRemove: (index: number) => void;
    question: QuestionDraft;
    questionCount: number;
}

export function QuestionCard({
    errors,
    index,
    onMove,
    onRemove,
    onRequiredChange,
    onTitleChange,
    onTypeChange,
    onOptionAdd,
    onOptionChange,
    onOptionRemove,
    question,
    questionCount,
}: QuestionCardProps) {
    const titleError = errors.find(
        (issue) => issue.path === `questions[${index}].title`,
    )?.message;

    return (
        <article className={styles.card}>
            <div className={styles.header}>
                <h2>Question {index + 1}</h2>
                <div className={styles.actions}>
                    <Button
                        aria-label={`Move question ${index + 1} up`}
                        disabled={index === 0}
                        onClick={() => onMove('up')}
                        variant="secondary"
                    >
                        Move up
                    </Button>
                    <Button
                        aria-label={`Move question ${index + 1} down`}
                        disabled={index === questionCount - 1}
                        onClick={() => onMove('down')}
                        variant="secondary"
                    >
                        Move down
                    </Button>
                    <Button
                        aria-label={`Remove question ${index + 1}`}
                        onClick={onRemove}
                        variant="secondary"
                    >
                        Remove
                    </Button>
                </div>
            </div>
            <div className={styles.fields}>
                <TextField
                    error={titleError}
                    id={`${question.clientId}-title`}
                    label="Question"
                    maxLength={MAX_QUESTION_TITLE_LENGTH}
                    onChange={onTitleChange}
                    value={question.title}
                />
                <QuestionTypeSelect
                    id={`${question.clientId}-type`}
                    onChange={onTypeChange}
                    value={question.type}
                />
                {(question.type === 'MULTIPLE_CHOICE' ||
                    question.type === 'CHECKBOX') && (
                    <OptionsEditor
                        clientId={question.clientId}
                        errors={errors}
                        onAdd={onOptionAdd}
                        onChange={onOptionChange}
                        onRemove={onOptionRemove}
                        options={question.options}
                        questionIndex={index}
                    />
                )}
                <Checkbox
                    checked={question.required}
                    id={`${question.clientId}-required`}
                    label="Required question"
                    onChange={onRequiredChange}
                />
            </div>
        </article>
    );
}
