import { createBrowserRouter } from 'react-router-dom';
import { HomePage } from '../pages/HomePage';
import { PlaceholderPage } from '../pages/PlaceholderPage';

export const router = createBrowserRouter([
    {
        path: '/',
        element: <HomePage />,
    },
    {
        path: '/forms/new',
        element: <PlaceholderPage title="Create a form" />,
    },
    {
        path: '/forms/:id/fill',
        element: <PlaceholderPage title="Fill out a form" />,
    },
    {
        path: '/forms/:id/responses',
        element: <PlaceholderPage title="Form responses" />,
    },
    {
        path: '*',
        element: <PlaceholderPage title="Page not found" />,
    },
]);
