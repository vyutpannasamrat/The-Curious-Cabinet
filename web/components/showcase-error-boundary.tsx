"use client";

import * as React from "react";

interface Props {
  viewLabel: string;
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ShowcaseErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false, message: "" };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || "Unexpected rendering error",
    };
  }

  componentDidCatch(error: Error) {
    console.error(`[Showcase:${this.props.viewLabel}]`, error);
  }

  private handleRetry = () => {
    this.setState({ hasError: false, message: "" });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen w-full items-center justify-center bg-neutral-950 p-6 pb-24 text-white">
          <div className="max-w-md rounded-2xl border border-white/15 bg-white/[0.04] p-6 text-center shadow-2xl">
            <p className="font-mono text-xs tracking-widest text-white/50 uppercase">
              {this.props.viewLabel}
            </p>
            <h2 className="mt-2 text-base font-semibold tracking-tight">
              This view hit a rendering error
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-white/60">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={this.handleRetry}
              className="mt-4 inline-flex cursor-pointer items-center justify-center rounded-full bg-white px-4 py-1.5 text-xs font-medium text-neutral-950 transition hover:bg-white/90"
            >
              Retry view
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
