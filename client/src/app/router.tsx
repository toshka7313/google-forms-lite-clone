import { createBrowserRouter } from 'react-router-dom';
import { lazy, Suspense, type ReactNode } from 'react';
import { PlaceholderPage } from '../pages/PlaceholderPage';
import { Spinner } from '../shared/ui/Spinner';

const HomePage = lazy(() =>
    import('../pages/HomePage').then((module) => ({
        default: module.HomePage,
    })),
);
const FormBuilderPage = lazy(() =>
    import('../features/form-builder/pages/FormBuilderPage').then((module) => ({
        default: module.FormBuilderPage,
    })),
);
const FormFillerPage = lazy(() =>
    import('../features/form-filler/pages/FormFillerPage').then((module) => ({
        default: module.FormFillerPage,
    })),
);
const FormResponsesPage = lazy(() =>
    import('../features/form-responses/pages/FormResponsesPage').then(
        (module) => ({
            default: module.FormResponsesPage,
        }),
    ),
);

function LazyPage({ children }: { children: ReactNode }) {
    return (
        <Suspense fallback={<Spinner label="Loading page" />}>
            {children}
        </Suspense>
    );
}

export const router = createBrowserRouter([
    {
        path: '/',
        element: (
            <LazyPage>
                <HomePage />
            </LazyPage>
        ),
        errorElement: <PlaceholderPage title="Page could not be loaded" />,
    },
    {
        path: '/forms/new',
        element: (
            <LazyPage>
                <FormBuilderPage />
            </LazyPage>
        ),
        errorElement: <PlaceholderPage title="Page could not be loaded" />,
    },
    {
        path: '/forms/:id/fill',
        element: (
            <LazyPage>
                <FormFillerPage />
            </LazyPage>
        ),
        errorElement: <PlaceholderPage title="Page could not be loaded" />,
    },
    {
        path: '/forms/:id/responses',
        element: (
            <LazyPage>
                <FormResponsesPage />
            </LazyPage>
        ),
        errorElement: <PlaceholderPage title="Page could not be loaded" />,
    },
    {
        path: '*',
        element: <PlaceholderPage title="Page not found" />,
    },
]);
