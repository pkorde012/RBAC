import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { USE_MOCK_API } from '@/constants';
import App from './App.jsx';
import './index.css';

async function enableMockingIfConfigured() {
  if (!USE_MOCK_API) return;
  const { worker } = await import('./mocks/browser');
  await worker.start({
    onUnhandledRequest: 'bypass',
  });
}

enableMockingIfConfigured().then(() => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
});
