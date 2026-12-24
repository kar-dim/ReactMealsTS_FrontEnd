import { Component, ReactNode } from 'react';
import RouteErrorPage from '../other/RouteError';

// If something breaks, we show a message instead of a blank page.
// React can only do this with a class component
class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
    state = { hasError: false };

    static getDerivedStateFromError() {
        return { hasError: true };
    }

    render() {
        return this.state.hasError
            ? <RouteErrorPage title="Something went wrong" errorText="This page could not be shown." errorDescription="Please reload and try again." />
            : this.props.children;
    }
}

export default ErrorBoundary;
