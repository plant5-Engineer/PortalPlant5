import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  /** Module name shown in the fallback card, e.g. "DASHBOARD KPI". */
  module: string;
  /** Section id to keep anchor navigation working while the module is down. */
  sectionId?: string;
  /** Grid placement classes for the fallback tile. */
  className?: string;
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
        <div id={this.props.sectionId} className={`tile ${this.props.className ?? ''}`} data-status="err" role="alert">
          <p className="label !text-err-text">▲ Module fault</p>
          <h2 className="mt-3 font-display text-xl font-semibold text-ink">Modul {this.props.module} gagal dimuat</h2>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Galat hanya terjadi pada modul ini. Modul lain, termasuk gateway aplikasi, tetap berfungsi normal.
          </p>
          <pre className="panel mt-4 overflow-x-auto p-3 font-mono text-xs text-muted">
            {this.state.error.message || String(this.state.error)}
          </pre>
          <button type="button" className="btn-ghost mt-5" onClick={this.reset}>
            Muat ulang modul
          </button>
        </div>
      );
    }
    return <div key={this.state.attempt} className="contents">{this.props.children}</div>;
  }
}
