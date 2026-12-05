import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { IrRamanSymmetryPanel } from './components/IrRamanSymmetryPanel';

export function App() {
  const [resetCounter, setResetCounter] = useState(0);

  return (
    <ErrorBoundary moduleName="IR and Raman Spectra Comparison" onReset={() => setResetCounter((c) => c + 1)}>
      <div className="app-shell">
        <header className="app-header">
          <div className="header-inner">
            <div className="brand">
              <div className="brand-icon">
                <Sparkles size={21} />
              </div>
              <div>
                <h1 className="brand-title">IR and Raman Spectra Comparison</h1>
                <p className="brand-subtitle">Point-group character tables, selection rules & Mutual Exclusion Principle explorer</p>
              </div>
            </div>
            <div className="status-pill" title="100% client-side offline-ready workbench">
              <span className="status-dot" />
              24/7 OFFLINE READY
            </div>
          </div>
        </header>

        <main className="main-content">
          <ErrorBoundary
            key={resetCounter}
            moduleName="IR and Raman Spectra Comparison"
            onReset={() => setResetCounter((c) => c + 1)}
          >
            <IrRamanSymmetryPanel />
          </ErrorBoundary>
        </main>

        <footer className="app-footer">
          IR and Raman Spectra Comparison · Deployed on GitHub Pages · 100% Client-Side Numerical &amp; Analytical Workbench
        </footer>
      </div>
    </ErrorBoundary>
  );
}

export default App;
