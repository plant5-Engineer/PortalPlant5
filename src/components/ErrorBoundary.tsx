import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  /** Module name shown in the fallback card, e.g. "DASHBOARD KPI". */
  module: string;
  /** Section id to keep anchor navigation working while the module is down. */
  sectionId?: string;
  children: ReactNode;
}
interface State {
  error: Error | null;
  attempt: number;
}

/** FR-07 — isolates runtime/parsing errors to a single module. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null, attempt: 0 };

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`[ErrorBoundary:${this.props.module}]`, error, info.componentStack);
  }

  private reset = () => this.setState((s) => ({ error: null, attempt: s.attempt + 1 }));

  render() {
    if (this.state.error) {
      return (
        <section id={this.props.sectionId} className="border-b hair py-16">
          <div className="wrap">
            <div role="alert" className="border border-err bg-surface p-6 sm:p-8">
              <p className="kicker !text-err-text">▲ MODULE FAULT</p>
              <h2 className="mt-3 font-display text-2xl uppercase tracking-wide text-ink">
                Modul {this.props.module} gagal dimuat
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-muted">
                Terjadi galat pada modul ini saja. Modul lain, termasuk Gateway aplikasi, tetap berfungsi normal.
              </p>
              <pre className="mt-4 overflow-x-auto border hair bg-canvas p-3 font-mono text-xs text-muted">
                {this.state.error.message || String(this.state.error)}
              </pre>
              <button type="button" className="btn-ghost mt-5" onClick={this.reset}>
                [ MUAT ULANG MODUL ]
              </button>
            </div>
          </div>
        </section>
      );
    }
    return <div key={this.state.attempt} className="contents">{this.props.children}</div>;
  }
}
