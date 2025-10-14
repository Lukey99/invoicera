type Listener = (event: string, payload?: any) => void;

declare global {
  // eslint-disable-next-line no-var
  var __SSE_BUS_LISTENERS__: Set<Listener> | undefined;
}

const listeners: Set<Listener> = global.__SSE_BUS_LISTENERS__ ?? new Set();
if (process.env.NODE_ENV !== 'production') {
  global.__SSE_BUS_LISTENERS__ = listeners;
}

export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function publish(event: string, payload?: any): void {
  for (const l of listeners) {
    try {
      l(event, payload);
    } catch (e) {
      // ignore listener errors
    }
  }
}


