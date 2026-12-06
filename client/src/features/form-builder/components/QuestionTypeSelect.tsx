import type { QuestionType } from '@forms/shared';
import { Select } from '../../../shared/ui/Select';

const questionTypes: { value: QuestionType; label: string }[] = [
    { value: 'TEXT', label: 'Short answer' },
    { value: 'MULTIPLE_CHOICE', label: 'Multiple choice' },
    { value: 'CHECKBOX', label: 'Checkboxes' },
    { value: 'DATE', label: 'Date' },
];

interface QuestionTypeSelectProps {
    id: string;
    onChange: (type: QuestionType) => void;
    value: QuestionType;
}

export function QuestionTypeSelect({
    id,
    onChange,
    value,
}: QuestionTypeSelectProps) {
    return (
        <Select
            id={id}
            label="Question type"
            onChange={onChange}
            options={questionTypes}
            value={value}
        />
    );
}
