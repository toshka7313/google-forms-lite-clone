// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { FormQuery } from '../../../shared/api/generated';
import { QuestionField } from './QuestionField';

type FormQuestion = NonNullable<FormQuery['form']>['questions'][number];

afterEach(() => {
    cleanup();
});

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
        expect(
            screen.getByRole('textbox', { name: /Your name.*required/i }),
        ).toBeTruthy();
    });

    it('renders multiple choice as a labeled radio group', () => {
        const { onChange } = renderQuestion({
            id: 'radio',
            title: 'Pick one',
            type: 'MULTIPLE_CHOICE',
            required: true,
            options: ['A', 'B'],
        });

        expect(
            screen.getByRole('radiogroup', { name: /Pick one.*required/i }),
        ).toBeTruthy();
        fireEvent.click(screen.getByRole('radio', { name: 'B' }));
        expect(onChange).toHaveBeenCalledWith('B');
    });

    it('renders checkbox choices and reports toggled values', () => {
        const { onToggle } = renderQuestion({
            id: 'checks',
            title: 'Select multiple',
            type: 'CHECKBOX',
            required: true,
            options: ['A', 'B'],
        });

        expect(
            screen.getByRole('group', {
                name: /Select multiple.*required/i,
            }),
        ).toBeTruthy();
        fireEvent.click(screen.getByRole('checkbox', { name: 'A' }));
        expect(onToggle).toHaveBeenCalledWith('A');
    });

    it('renders date questions as date inputs', () => {
        const { onChange } = renderQuestion({
            id: 'date',
            title: 'Visit date',
            type: 'DATE',
            required: true,
            options: [],
        });

        fireEvent.change(screen.getByLabelText(/Visit date/), {
            target: { value: '2026-12-06' },
        });
        expect(onChange).toHaveBeenCalledWith('2026-12-06');
        expect(
            screen.getByLabelText(/Visit date/).getAttribute('type'),
        ).toBe('date');
        expect(
            screen.getByLabelText(/Visit date.*required/i),
        ).toBeTruthy();
    });

    it('does not announce required for optional questions', () => {
        renderQuestion({
            id: 'optional-text',
            title: 'Optional text',
            type: 'TEXT',
            required: false,
            options: [],
        });
        renderQuestion({
            id: 'optional-radio',
            title: 'Optional radio',
            type: 'MULTIPLE_CHOICE',
            required: false,
            options: ['A'],
        });
        renderQuestion({
            id: 'optional-checkbox',
            title: 'Optional checkbox',
            type: 'CHECKBOX',
            required: false,
            options: ['A'],
        });
        renderQuestion({
            id: 'optional-date',
            title: 'Optional date',
            type: 'DATE',
            required: false,
            options: [],
        });

        expect(
            screen.queryByRole('textbox', { name: /required/i }),
        ).toBeNull();
        expect(
            screen.queryByRole('radiogroup', { name: /required/i }),
        ).toBeNull();
        expect(screen.queryByRole('group', { name: /required/i })).toBeNull();
    });
});
