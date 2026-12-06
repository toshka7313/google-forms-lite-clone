import { configureStore } from '@reduxjs/toolkit';
import { formBuilderReducer } from '../features/form-builder/slice/formBuilderSlice';
import { enhancedApi } from '../shared/api/enhancedApi';

export const store = configureStore({
    reducer: {
        formBuilder: formBuilderReducer,
        [enhancedApi.reducerPath]: enhancedApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().concat(enhancedApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
