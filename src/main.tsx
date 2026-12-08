import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {ErrorBoundary} from './components/ErrorBoundary.tsx';
import './index.css';

window.addEventListener(
  'error',
  (event) => {
    const stack = event.error && typeof event.error.stack === 'string' ? event.error.stack : '';
    if (
      (event.filename && event.filename.includes('chrome-extension://')) ||
      stack.includes('chrome-extension://')
    ) {
      event.stopImmediatePropagation();
      event.preventDefault();
    }
  },
  true
);

window.addEventListener(
  'unhandledrejection',
  (event) => {
    const stack = event.reason && typeof event.reason.stack === 'string' ? event.reason.stack : '';
    if (stack.includes('chrome-extension://')) {
      event.stopImmediatePropagation();
      event.preventDefault();
    }
  },
  true
);

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);

