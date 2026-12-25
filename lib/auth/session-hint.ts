/**
 * Non-secret client session hint helpers.
 *
 * The real refresh token lives exclusively in an HttpOnly cookie on the API host
 * and is never exposed to JavaScript. To avoid firing guaranteed-401
 * POST /api/v1/auth/refresh calls for anonymous guests on every page load,
 * the client tracks a boolean `hasSessionHint` inside the persisted `auth-storage`
 * entry (and remains backward-compatible with legacy `{ isAuthenticated: true }`).
 */

export const AUTH_STORAGE_KEY = "auth-storage";

export interface StorageLike {
  getItem: (key: string) => string | null;
  setItem?: (key: string, value: string) => void;
  removeItem?: (key: string) => void;
}

export interface SilentRefreshDecisionInput {
  accessToken: string | null;
  isAuthenticated: boolean;
  hasSessionHint: boolean;
  persistedHint: boolean;
}

function getDefaultStorage(): StorageLike | null {
  if (typeof globalThis === "undefined") {
    return null;
  }
  try {
    return "localStorage" in globalThis && globalThis.localStorage
      ? globalThis.localStorage
      : null;
  } catch {
    return null;
  }
}

export function readPersistedSessionHint(
  storage: StorageLike | null = getDefaultStorage(),
): boolean {
  if (!storage) {
    return false;
  }
  try {
    const raw = storage.getItem(AUTH_STORAGE_KEY);
    if (!raw) {
      return false;
    }
    const parsed = JSON.parse(raw) as {
      state?: { hasSessionHint?: unknown; isAuthenticated?: unknown };
    };
    return Boolean(
      parsed?.state?.hasSessionHint === true ||
      parsed?.state?.isAuthenticated === true,
    );
  } catch {
    return false;
  }
}

export function shouldAttemptSilentRefresh(
  input: SilentRefreshDecisionInput,
): boolean {
  if (input.accessToken) {
    return false;
  }
  return Boolean(
    input.hasSessionHint || input.isAuthenticated || input.persistedHint,
  );
}
