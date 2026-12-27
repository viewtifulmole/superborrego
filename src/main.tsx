import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Register Service Worker with automatic background updates when new levels are published!
const updateSW = registerSW({
  immediate: true,
  onNeedRefresh() {
    updateSW(true);
  },
  onRegisteredSW(_swUrl, registration) {
    if (!registration) return;
    // Check for new level/content updates every 30 minutes while app stays open
    window.setInterval(() => {
      void registration.update();
    }, 30 * 60 * 1000);
  },
});

createRoot(document.getElementById('root')!).render(<App />);
