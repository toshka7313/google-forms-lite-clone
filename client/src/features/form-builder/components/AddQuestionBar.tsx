import { useState } from 'react';
import type { QuestionType } from '@forms/shared';
import { Button } from '../../../shared/ui/Button';
import { QuestionTypeSelect } from './QuestionTypeSelect';
import styles from './AddQuestionBar.module.css';

interface AddQuestionBarProps {
    disabled?: boolean;
    onAddQuestion: (type: QuestionType) => void;
}

export function AddQuestionBar({
    disabled = false,
    onAddQuestion,
}: AddQuestionBarProps) {
    const [type, setType] = useState<QuestionType>('TEXT');

    return (
        <div className={styles.bar}>
            <QuestionTypeSelect
                id="new-question-type"
                onChange={setType}
                value={type}
            />
            <Button
                disabled={disabled}
                onClick={() => onAddQuestion(type)}
                variant="secondary"
            >
                Add question
            </Button>
        </div>
    );
}
