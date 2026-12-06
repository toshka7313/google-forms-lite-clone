import { Component, type PropsWithChildren } from 'react';
import { RouterProvider } from 'react-router-dom';
import { router } from './app/router';

interface AppErrorBoundaryState {
    hasError: boolean;
}

class AppErrorBoundary extends Component<
    PropsWithChildren,
    AppErrorBoundaryState
> {
    override state: AppErrorBoundaryState = { hasError: false };

    static getDerivedStateFromError(): AppErrorBoundaryState {
        return { hasError: true };
    }

    override render() {
        if (this.state.hasError) {
            return (
                <main>
                    <h1>Something went wrong</h1>
                    <p>The page could not be displayed.</p>
                    <a href="/">Return to Forms Lite</a>
                </main>
            );
        }

        return this.props.children;
    }
}

export function App() {
    return (
        <AppErrorBoundary>
            <RouterProvider router={router} />
        </AppErrorBoundary>
    );
}
