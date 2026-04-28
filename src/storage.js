import { createInitialState, STORAGE_KEY } from "./state.js";

export function loadState() {
  const fallback = createInitialState();

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return fallback;
    }

    const parsed = JSON.parse(raw);
    return {
      ...fallback,
      ...parsed,
      settings: { ...fallback.settings, ...parsed.settings },
      ui: { ...fallback.ui, ...parsed.ui },
      offers: Array.isArray(parsed.offers) && parsed.offers.length > 0 ? parsed.offers : fallback.offers
    };
  } catch {
    return fallback;
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function clearState() {
  localStorage.removeItem(STORAGE_KEY);
}
