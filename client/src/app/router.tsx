import { createBrowserRouter } from 'react-router-dom';
import { HomePage } from '../pages/HomePage';
import { PlaceholderPage } from '../pages/PlaceholderPage';
import { FormBuilderPage } from '../features/form-builder/pages/FormBuilderPage';
import { FormFillerPage } from '../features/form-filler/pages/FormFillerPage';
import { FormResponsesPage } from '../features/form-responses/pages/FormResponsesPage';

export const router = createBrowserRouter([
    {
        path: '/',
        element: <HomePage />,
    },
    {
        path: '/forms/new',
        element: <FormBuilderPage />,
    },
    {
        path: '/forms/:id/fill',
        element: <FormFillerPage />,
    },
    {
        path: '/forms/:id/responses',
        element: <FormResponsesPage />,
    },
    {
        path: '*',
        element: <PlaceholderPage title="Page not found" />,
    },
]);
