import { Component, type ReactNode } from 'react';
import { t } from '../i18n';

export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="page" role="alert">
          <div className="paper narrow">
            <h1>{t('error.title')}</h1>
            <pre className="muted">{this.state.error.message}</pre>
            <button className="btn primary" onClick={() => location.reload()}>
              {t('error.reload')}
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
