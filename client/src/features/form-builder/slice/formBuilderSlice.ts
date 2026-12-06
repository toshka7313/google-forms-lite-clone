import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';
import {
    MAX_OPTIONS_PER_QUESTION,
    MAX_QUESTIONS,
    type QuestionType,
} from '@forms/shared';

export interface QuestionDraft {
    clientId: string;
    title: string;
    type: QuestionType;
    required: boolean;
    options: string[];
}

export interface FormDraft {
    title: string;
    description: string;
    questions: QuestionDraft[];
}

export interface FormBuilderState extends FormDraft {
    touched: boolean;
    submitAttempted: boolean;
}

function createInitialState(): FormBuilderState {
    return {
        title: '',
        description: '',
        questions: [],
        touched: false,
        submitAttempted: false,
    };
}

function isChoiceType(type: QuestionType): boolean {
    return type === 'MULTIPLE_CHOICE' || type === 'CHECKBOX';
}

const formBuilderSlice = createSlice({
    name: 'formBuilder',
    initialState: createInitialState(),
    reducers: {
        setTitle(state, action: PayloadAction<string>) {
            state.title = action.payload;
            state.touched = true;
        },
        setDescription(state, action: PayloadAction<string>) {
            state.description = action.payload;
            state.touched = true;
        },
        addQuestion: {
            reducer(
                state,
                action: PayloadAction<{
                    clientId: string;
                    type: QuestionType;
                }>,
            ) {
                const { clientId, type } = action.payload;
                if (state.questions.length >= MAX_QUESTIONS) {
                    return;
                }
                state.questions.push({
                    clientId,
                    title: '',
                    type,
                    required: false,
                    options: isChoiceType(type) ? ['', ''] : [],
                });
                state.touched = true;
            },
            prepare(type: QuestionType) {
                return { payload: { clientId: nanoid(), type } };
            },
        },
        removeQuestion(state, action: PayloadAction<string>) {
            const index = state.questions.findIndex(
                (question) => question.clientId === action.payload,
            );
            if (index >= 0) {
                state.questions.splice(index, 1);
            } else {
                return;
            }
            state.touched = true;
        },
        moveQuestion(
            state,
            action: PayloadAction<{
                clientId: string;
                direction: 'up' | 'down';
            }>,
        ) {
            const index = state.questions.findIndex(
                (question) => question.clientId === action.payload.clientId,
            );
            const targetIndex =
                action.payload.direction === 'up' ? index - 1 : index + 1;

            if (
                index < 0 ||
                targetIndex < 0 ||
                targetIndex >= state.questions.length
            ) {
                return;
            }

            const currentQuestion = state.questions[index];
            const targetQuestion = state.questions[targetIndex];
            if (currentQuestion === undefined || targetQuestion === undefined) {
                return;
            }

            state.questions[index] = targetQuestion;
            state.questions[targetIndex] = currentQuestion;
            state.touched = true;
        },
        updateQuestion(
            state,
            action: PayloadAction<{
                clientId: string;
                changes: Partial<Pick<QuestionDraft, 'title' | 'type'>>;
            }>,
        ) {
            const question = state.questions.find(
                (item) => item.clientId === action.payload.clientId,
            );

            if (question === undefined) {
                return;
            }

            const nextType = action.payload.changes.type;
            if (nextType !== undefined && nextType !== question.type) {
                question.type = nextType;
                question.options = isChoiceType(nextType) ? ['', ''] : [];
            }

            const nextTitle = action.payload.changes.title;
            if (nextTitle !== undefined) {
                question.title = nextTitle;
            }
            state.touched = true;
        },
        toggleRequired(state, action: PayloadAction<string>) {
            const question = state.questions.find(
                (item) => item.clientId === action.payload,
            );
            if (question !== undefined) {
                question.required = !question.required;
                state.touched = true;
            }
        },
        addOption(state, action: PayloadAction<string>) {
            const question = state.questions.find(
                (item) => item.clientId === action.payload,
            );
            if (
                question !== undefined &&
                isChoiceType(question.type) &&
                question.options.length < MAX_OPTIONS_PER_QUESTION
            ) {
                question.options.push('');
                state.touched = true;
            }
        },
        updateOption(
            state,
            action: PayloadAction<{
                clientId: string;
                optionIndex: number;
                value: string;
            }>,
        ) {
            const question = state.questions.find(
                (item) => item.clientId === action.payload.clientId,
            );
            if (
                question !== undefined &&
                question.options[action.payload.optionIndex] !== undefined
            ) {
                question.options[action.payload.optionIndex] =
                    action.payload.value;
                state.touched = true;
            }
        },
        removeOption(
            state,
            action: PayloadAction<{
                clientId: string;
                optionIndex: number;
            }>,
        ) {
            const question = state.questions.find(
                (item) => item.clientId === action.payload.clientId,
            );
            if (
                question !== undefined &&
                question.options.length > 2 &&
                action.payload.optionIndex >= 0 &&
                action.payload.optionIndex < question.options.length
            ) {
                question.options.splice(action.payload.optionIndex, 1);
                state.touched = true;
            }
        },
        markSubmitAttempted(state) {
            state.submitAttempted = true;
        },
        reset() {
            return createInitialState();
        },
    },
});

export const {
    addOption,
    addQuestion,
    markSubmitAttempted,
    moveQuestion,
    removeOption,
    removeQuestion,
    reset,
    setDescription,
    setTitle,
    toggleRequired,
    updateOption,
    updateQuestion,
} = formBuilderSlice.actions;

export const formBuilderReducer = formBuilderSlice.reducer;
