import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Google Maps Demo Key quota/auth failure handler
declare global {
  interface Window {
    gm_authFailure?: () => void;
    __gmpQuotaEventFired?: boolean;
  }
}

const dispatchGmpQuotaEvent = () => {
  if (typeof window === 'undefined' || window.__gmpQuotaEventFired) return;
  window.__gmpQuotaEventFired = true;
  window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
};

window.gm_authFailure = () => {
  dispatchGmpQuotaEvent();
};

const originalConsoleError = console.error.bind(console);
console.error = (...args: unknown[]) => {
  const joined = args.map((a) => (typeof a === 'string' ? a : '')).join(' ');
  if (joined.includes('OverQuotaMapError') || joined.includes('QuotaExceededError')) {
    dispatchGmpQuotaEvent();
  }
  originalConsoleError(...args);
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
