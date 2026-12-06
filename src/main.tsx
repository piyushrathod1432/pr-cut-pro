import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import { installDynamicPWAManifestAndIcons } from './engine/pwaIconGenerator.ts';
import './index.css';

installDynamicPWAManifestAndIcons();

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  registerSW({ immediate: true });
} else if (import.meta.env.DEV && 'serviceWorker' in navigator) {
  navigator.serviceWorker
    .getRegistrations()
    .then((regs) => {
      for (const reg of regs) {
        const urls = [reg.active?.scriptURL, reg.installing?.scriptURL, reg.waiting?.scriptURL];
        if (urls.some((u) => u && u.includes('dev-sw.js'))) {
          void reg.unregister();
        }
      }
    })
    .catch(() => {});
}

createRoot(document.getElementById('root')!).render(<App />);
