import { configureStore } from '@reduxjs/toolkit';
import { formBuilderReducer } from '../features/form-builder/slice/formBuilderSlice';
import { formFillerReducer } from '../features/form-filler/slice/formFillerSlice';
import { enhancedApi } from '../shared/api/enhancedApi';

export const store = configureStore({
    reducer: {
        formBuilder: formBuilderReducer,
        formFiller: formFillerReducer,
        [enhancedApi.reducerPath]: enhancedApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().concat(enhancedApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
