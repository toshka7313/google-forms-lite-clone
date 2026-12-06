import type { MutationCreateFormArgs } from '../../generated/types.js';

export type FormInput = Pick<
    MutationCreateFormArgs,
    'title' | 'description' | 'questions'
>;

export interface ValidationIssue {
    path: string;
    message: string;
}
