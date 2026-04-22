
import React, { Component, ErrorInfo, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

interface Props {
    children?: ReactNode;
    t: (key: string) => string;
}

interface State {
    hasError: boolean;
    error: Error | null;
    errorInfo: ErrorInfo | null;
}

class ErrorBoundary extends React.Component<Props, State> {
    public state: State = {
        hasError: false,
        error: null,
        errorInfo: null
    };

    public static getDerivedStateFromError(error: Error): State {
        // Update state so the next render will show the fallback UI.
        return { hasError: true, error, errorInfo: null };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error("Uncaught error:", error, errorInfo);
        this.setState({ errorInfo });
    }

    public render() {
        const { t } = this.props;

        if (this.state.hasError) {
            return (
                <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white p-8">
                    <div className="max-w-2xl w-full bg-red-900/20 border border-red-500/50 rounded-2xl p-8">
                        <h1 className="text-3xl font-bold text-red-400 mb-4">{t('errorBoundary.title')}</h1>
                        <p className="text-gray-300 mb-6">{t('errorBoundary.subtitle')}</p>

                        <div className="bg-black/50 p-4 rounded-lg overflow-auto mb-6">
                            <p className="font-mono text-red-300 text-sm mb-2">{this.state.error?.toString()}</p>
                            <pre className="font-mono text-gray-500 text-xs whitespace-pre-wrap">
                                {this.state.errorInfo?.componentStack}
                            </pre>
                        </div>

                        <button
                            onClick={() => window.location.reload()}
                            className="px-6 py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-lg transition-colors"
                        >
                            {t('errorBoundary.reloadPage')}
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default function ErrorBoundaryWrapper(props: any) {
    const { t } = useTranslation();
    return <ErrorBoundary t={t} {...props} />;
}
