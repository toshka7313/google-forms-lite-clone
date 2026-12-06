import { MAX_OPTION_LENGTH, MAX_OPTIONS_PER_QUESTION } from '@forms/shared';
import { Button } from '../../../shared/ui/Button';
import { TextField } from '../../../shared/ui/TextField';
import type { ValidationIssue } from '@forms/shared';
import styles from './OptionsEditor.module.css';

interface OptionsEditorProps {
    clientId: string;
    errors: ValidationIssue[];
    questionIndex: number;
    onAdd: () => void;
    onChange: (index: number, value: string) => void;
    onRemove: (index: number) => void;
    options: string[];
}

export function OptionsEditor({
    clientId,
    errors,
    questionIndex,
    onAdd,
    onChange,
    onRemove,
    options,
}: OptionsEditorProps) {
    return (
        <fieldset className={styles.options}>
            <legend>Answer options</legend>
            {options.map((option, index) => {
                const path = `questions[${questionIndex}].options[${index}]`;
                const error = errors.find(
                    (issue) => issue.path === path,
                )?.message;

                return (
                    <div className={styles.optionRow} key={index}>
                        <TextField
                            aria-label={`Option ${index + 1}`}
                            error={error}
                            id={`${clientId}-option-${index}`}
                            label={`Option ${index + 1}`}
                            maxLength={MAX_OPTION_LENGTH}
                            onChange={(value) => onChange(index, value)}
                            value={option}
                        />
                        <Button
                            aria-label={`Remove option ${index + 1}`}
                            disabled={options.length <= 2}
                            onClick={() => onRemove(index)}
                            variant="secondary"
                        >
                            Remove
                        </Button>
                    </div>
                );
            })}
            <Button
                disabled={options.length >= MAX_OPTIONS_PER_QUESTION}
                onClick={onAdd}
                variant="secondary"
            >
                Add option
            </Button>
        </fieldset>
    );
}
