"use client";

import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";

import {
  initialAppData,
  isStoredAppData,
  type AppData,
} from "@/lib/order-utils";
import type { Product } from "@/lib/product-utils";

const storageKey = "gutemapp:app-data:v1";
const listeners = new Set<() => void>();
const serverSnapshot: StoreSnapshot = {
  appData: initialAppData,
  storageError: "",
};

type StoreSnapshot = {
  appData: AppData;
  storageError: string;
};

type AppDataContextValue = {
  appData: AppData;
  setAppData: Dispatch<SetStateAction<AppData>>;
  setProducts: Dispatch<SetStateAction<Product[]>>;
  storageError: string;
};

let snapshot = serverSnapshot;
let hasLoadedStorage = false;

const AppDataContext = createContext<AppDataContextValue | null>(null);

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

function getSnapshot() {
  if (typeof window === "undefined" || hasLoadedStorage) return snapshot;

  hasLoadedStorage = true;


  // Carga los datos una sola vez en el navegador; durante el render del servidor conserva los datos de ejemplo.
  try {
    const savedData = window.localStorage.getItem(storageKey);

    if (savedData) {
      const parsedData: unknown = JSON.parse(savedData);

      if (!isStoredAppData(parsedData)) {
        throw new Error("Los datos guardados no tienen el formato esperado.");
      }

      snapshot = { appData: parsedData, storageError: "" };
    }
  } catch (error) {
    const reason =
      error instanceof Error ? error.message : "Error desconocido.";
    snapshot = {
      appData: initialAppData,
      storageError: `No se pudieron cargar los datos guardados. Se mostrarán los datos de ejemplo. ${reason}`,
    };
  }

  return snapshot;
}

function subscribe(listener: () => void) {
  listeners.add(listener);


  // Sincroniza los cambios que otra pestaña guarda en la misma clave.
  function syncFromAnotherTab(event: StorageEvent) {
    if (event.key !== storageKey || !event.newValue) return;

    try {
      const parsedData: unknown = JSON.parse(event.newValue);

      if (!isStoredAppData(parsedData)) {
        throw new Error("Los datos recibidos no tienen el formato esperado.");
      }

      snapshot = { appData: parsedData, storageError: "" };
      notifyListeners();
    } catch (error) {
      const reason =
        error instanceof Error ? error.message : "Error desconocido.";
      snapshot = {
        ...snapshot,
        storageError: `No se pudieron sincronizar los datos. ${reason}`,
      };
      notifyListeners();
    }
  }

  window.addEventListener("storage", syncFromAnotherTab);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", syncFromAnotherTab);
  };
}

function getServerSnapshot() {
  return serverSnapshot;
}

function updateAppData(update: SetStateAction<AppData>) {
  const current = getSnapshot().appData;
  const next = typeof update === "function" ? update(current) : update;
  let nextSnapshot: StoreSnapshot = { appData: next, storageError: "" };


  // Mantiene el cambio en pantalla aunque el navegador no permita guardarlo.
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(next));
  } catch (error) {
    const reason =
      error instanceof Error ? error.message : "Error desconocido.";
    nextSnapshot = {
      appData: next,
      storageError: `No se pudieron guardar los cambios en este navegador. ${reason}`,
    };
  }

  snapshot = nextSnapshot;
  notifyListeners();
}

function updateProducts(update: SetStateAction<Product[]>) {
  updateAppData((current) => ({
    ...current,
    products: typeof update === "function" ? update(current.products) : update,
  }));
}

// Comparte pedidos y existencias entre rutas y conserva los cambios en el navegador.
export function AppDataProvider({ children }: { children: ReactNode }) {
  const storeSnapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  const contextValue = useMemo(
    () => ({
      appData: storeSnapshot.appData,
      setAppData: updateAppData,
      setProducts: updateProducts,
      storageError: storeSnapshot.storageError,
    }),
    [storeSnapshot],
  );

  return (
    <AppDataContext.Provider value={contextValue}>
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const value = useContext(AppDataContext);

  if (!value) {
    throw new Error("useAppData debe usarse dentro de AppDataProvider.");
  }

  return value;
}

export function AppDataStorageNotice() {
  const { storageError } = useAppData();

  if (!storageError) return null;

  return (
    <p
      role="alert"
      className="mx-4 mt-3 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive md:mx-6 lg:mx-8"
    >
      {storageError}
    </p>
  );
}
