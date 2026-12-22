import "@testing-library/jest-dom/vitest";
import { resetPlayerHealthCache } from "../lib/usePlayerHealth";
import { resetSsrLiveSnapshot } from "../lib/ssrLiveData";

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => {
      store[key] = value;
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
    get length() {
      return Object.keys(store).length;
    },
    key: (index: number) => Object.keys(store)[index] ?? null,
  };
})();

if (typeof window !== "undefined") {
  Object.defineProperty(window, "localStorage", { value: localStorageMock });
  beforeEach(() => {
    localStorageMock.clear();
    resetPlayerHealthCache();
    resetSsrLiveSnapshot();
  });
}

// Mock import.meta.env
(globalThis as any).import = { meta: { env: {} } };
