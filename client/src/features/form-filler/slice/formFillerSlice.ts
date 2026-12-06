import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface FormFillerState {
    formId: string | null;
    values: Record<string, string[]>;
}

const initialState: FormFillerState = {
    formId: null,
    values: {},
};

export function toggleValue(
    values: readonly string[],
    value: string,
): string[] {
    return values.includes(value)
        ? values.filter((item) => item !== value)
        : [...values, value];
}

const formFillerSlice = createSlice({
    name: 'formFiller',
    initialState,
    reducers: {
        init(state, action: PayloadAction<string>) {
            if (state.formId !== action.payload) {
                state.formId = action.payload;
                state.values = {};
            }
        },
        setValue(
            state,
            action: PayloadAction<{ questionId: string; value: string }>,
        ) {
            state.values[action.payload.questionId] = [action.payload.value];
        },
        toggleCheckboxValue(
            state,
            action: PayloadAction<{ questionId: string; value: string }>,
        ) {
            const currentValues = state.values[action.payload.questionId] ?? [];
            state.values[action.payload.questionId] = toggleValue(
                currentValues,
                action.payload.value,
            );
        },
        reset(state) {
            state.values = {};
        },
    },
});

export const { init, reset, setValue, toggleCheckboxValue } =
    formFillerSlice.actions;

export const formFillerReducer = formFillerSlice.reducer;
