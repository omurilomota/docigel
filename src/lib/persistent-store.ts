export interface PersistentStore<T> {
  get: () => T;
  getServer: () => T;
  set: (value: T) => void;
  subscribe: (listener: () => void) => () => void;
}

/** Estado salvo no navegador, compartilhado entre componentes e abas. */
export function createPersistentStore<T>(
  key: string,
  initial: T,
  parse: (raw: unknown) => T,
): PersistentStore<T> {
  let value = initial;
  let loaded = false;
  const listeners = new Set<() => void>();

  function read(): T {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? parse(JSON.parse(raw)) : initial;
    } catch {
      return initial; // armazenamento bloqueado ou conteúdo corrompido
    }
  }

  function notify() {
    listeners.forEach((listener) => listener());
  }

  function onStorage(event: StorageEvent) {
    if (event.key !== key && event.key !== null) return;
    value = read();
    notify();
  }

  return {
    get() {
      if (!loaded && typeof window !== "undefined") {
        value = read();
        loaded = true;
      }
      return value;
    },
    getServer: () => initial,
    set(next) {
      value = next;
      loaded = true;
      try {
        window.localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // sem armazenamento, a lista vale só enquanto a página estiver aberta
      }
      notify();
    },
    subscribe(listener) {
      if (listeners.size === 0) window.addEventListener("storage", onStorage);
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) window.removeEventListener("storage", onStorage);
      };
    },
  };
}
