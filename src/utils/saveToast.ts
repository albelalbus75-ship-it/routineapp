export type SaveToastKind = 'task' | 'goal' | 'general';

export interface SaveToastEvent {
  id: number;
  kind: SaveToastKind;
}

type Listener = (event: SaveToastEvent) => void;

const listeners = new Set<Listener>();

export function emitSaveToast(kind: SaveToastKind = 'general') {
  const event: SaveToastEvent = {
    id: Date.now() + Math.random(),
    kind,
  };
  listeners.forEach((listener) => {
    try {
      listener(event);
    } catch {
      // ignore listener errors
    }
  });
}

export function subscribeSaveToast(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
