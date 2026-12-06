// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { FormQuery } from '../../../shared/api/generated';
import { QuestionField } from './QuestionField';

type FormQuestion = NonNullable<FormQuery['form']>['questions'][number];

function renderQuestion(question: FormQuestion) {
    const onChange = vi.fn();
    const onToggle = vi.fn();
    render(
        <QuestionField
            onChange={onChange}
            onToggle={onToggle}
            question={question}
            values={[]}
        />,
    );
    return { onChange, onToggle };
}

describe('QuestionField', () => {
    it('renders text questions as text inputs', () => {
        const { onChange } = renderQuestion({
            id: 'text',
            title: 'Your name',
            type: 'TEXT',
            required: true,
            options: [],
        });

        fireEvent.change(screen.getByRole('textbox', { name: /Your name/ }), {
            target: { value: 'Taylor' },
        });
        expect(onChange).toHaveBeenCalledWith('Taylor');
        expect(screen.getByText('Required')).toBeTruthy();
    });

    it('renders multiple choice as a labeled radio group', () => {
        const { onChange } = renderQuestion({
            id: 'radio',
            title: 'Pick one',
            type: 'MULTIPLE_CHOICE',
            required: false,
            options: ['A', 'B'],
        });

        expect(screen.getByRole('group', { name: 'Pick one' })).toBeTruthy();
        fireEvent.click(screen.getByRole('radio', { name: 'B' }));
        expect(onChange).toHaveBeenCalledWith('B');
    });

    it('renders checkbox choices and reports toggled values', () => {
        const { onToggle } = renderQuestion({
            id: 'checks',
            title: 'Select multiple',
            type: 'CHECKBOX',
            required: false,
            options: ['A', 'B'],
        });

        expect(
            screen.getByRole('group', { name: 'Select multiple' }),
        ).toBeTruthy();
        fireEvent.click(screen.getByRole('checkbox', { name: 'A' }));
        expect(onToggle).toHaveBeenCalledWith('A');
    });

    it('renders date questions as date inputs', () => {
        const { onChange } = renderQuestion({
            id: 'date',
            title: 'Visit date',
            type: 'DATE',
            required: false,
            options: [],
        });

        fireEvent.change(screen.getByLabelText('Visit date'), {
            target: { value: '2026-12-06' },
        });
        expect(onChange).toHaveBeenCalledWith('2026-12-06');
        expect(screen.getByLabelText('Visit date').getAttribute('type')).toBe(
            'date',
        );
    });
});
