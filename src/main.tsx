import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

let swRegistration: ServiceWorkerRegistration | undefined;

registerSW({
  immediate: true,
  onRegisteredSW(_swUrl, registration) {
    swRegistration = registration;
    if (registration) {
      void registration.update().catch(() => {});
    }
  },
  onOfflineReady() {},
  onNeedRefresh() {},
});

// Keep active Service Worker up to date when internet returns or tab regains focus
if (typeof window !== 'undefined') {
  const triggerSwUpdate = () => {
    if (swRegistration) {
      void swRegistration.update().catch(() => {});
    }
  };
  window.addEventListener('online', triggerSwUpdate);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      triggerSwUpdate();
    }
  });
}

// Tier 1 Google Maps Demo Key quota defense (auth failure & OverQuotaMapError)
(window as unknown as {gm_authFailure?: () => void}).gm_authFailure = () => {
  window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
};
const origError = console.error;
console.error = (...args: unknown[]) => {
  origError.apply(console, args);
  const msg = args.map((a) => String(a)).join(' ');
  if (msg.includes('OverQuotaMapError') || msg.includes('QuotaExceededError')) {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  }
};

createRoot(document.getElementById('root')!).render(<App />);
