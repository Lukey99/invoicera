import { setupWorker } from 'msw/browser';
import { handlers } from './handlers';

const worker = typeof window !== 'undefined' ? setupWorker(...handlers) : null;

export async function startMocks() {
  if (typeof window === 'undefined' || !worker) return;
  if ((window as any).__msw) return;
  await worker.start({ serviceWorker: { url: '/mockServiceWorker.js' } });
  (window as any).__msw = true;
}
