import { Component, type ErrorInfo, type ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Catches render-time errors from the whole tree and shows a visible,
 * German-first fallback with a reload action instead of a blank page.
 */
export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Unhandled render error:", error, info);
  }

  private handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          data-ocid="error_state"
          className="flex min-h-screen items-center justify-center bg-background px-6 py-12"
        >
          <div className="w-full max-w-md rounded-lg border border-border bg-card p-8 text-center shadow-subtle">
            <h1 className="font-display text-xl font-semibold text-foreground">
              Die App konnte nicht geladen werden.
            </h1>
            <p className="mt-3 text-sm text-muted-foreground">
              Bitte laden Sie die Seite neu. Wenn das Problem weiterhin besteht,
              versuchen Sie es später erneut.
            </p>
            <button
              type="button"
              data-ocid="error_state.reload_button"
              onClick={this.handleReload}
              className="mt-6 inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Seite neu laden
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
