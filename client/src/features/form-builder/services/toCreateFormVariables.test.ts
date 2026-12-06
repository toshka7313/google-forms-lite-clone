import { describe, expect, it } from 'vitest';
import { toCreateFormVariables } from './toCreateFormVariables';

describe('toCreateFormVariables', () => {
    it('trims form fields, removes client IDs, and omits non-choice options', () => {
        expect(
            toCreateFormVariables({
                title: '  Feedback  ',
                description: '  Please respond.  ',
                questions: [
                    {
                        clientId: 'temporary-1',
                        title: '  How was it?  ',
                        type: 'TEXT',
                        required: true,
                        options: ['must be dropped'],
                    },
                    {
                        clientId: 'temporary-2',
                        title: '  Pick one  ',
                        type: 'MULTIPLE_CHOICE',
                        required: false,
                        options: ['  Good  ', 'Average'],
                    },
                    {
                        clientId: 'temporary-3',
                        title: '  Visit date  ',
                        type: 'DATE',
                        required: false,
                        options: ['also dropped'],
                    },
                ],
            }),
        ).toEqual({
            title: 'Feedback',
            description: 'Please respond.',
            questions: [
                { title: 'How was it?', type: 'TEXT', required: true },
                {
                    title: 'Pick one',
                    type: 'MULTIPLE_CHOICE',
                    required: false,
                    options: ['Good', 'Average'],
                },
                { title: 'Visit date', type: 'DATE', required: false },
            ],
        });
    });

    it('normalizes a blank description to null', () => {
        expect(
            toCreateFormVariables({
                title: ' Form ',
                description: '   ',
                questions: [],
            }).description,
        ).toBeNull();
    });
});
