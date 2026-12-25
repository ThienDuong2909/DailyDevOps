import test from "node:test";
import assert from "node:assert/strict";
import {
  AUTH_STORAGE_KEY,
  readPersistedSessionHint,
  shouldAttemptSilentRefresh,
  type StorageLike,
} from "../../lib/auth/session-hint";

function createMemoryStorage(
  initial: Record<string, string> = {},
): StorageLike {
  const store = new Map(Object.entries(initial));
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}

test("readPersistedSessionHint returns false for fresh guest or empty storage", () => {
  assert.equal(readPersistedSessionHint(null), false);
  assert.equal(readPersistedSessionHint(createMemoryStorage()), false);
  assert.equal(
    readPersistedSessionHint(
      createMemoryStorage({
        [AUTH_STORAGE_KEY]: JSON.stringify({
          state: { isAuthenticated: false, hasSessionHint: false },
          version: 0,
        }),
      }),
    ),
    false,
  );
});

test("readPersistedSessionHint returns true for active session hint and legacy persisted isAuthenticated", () => {
  assert.equal(
    readPersistedSessionHint(
      createMemoryStorage({
        [AUTH_STORAGE_KEY]: JSON.stringify({
          state: { isAuthenticated: true, hasSessionHint: true },
          version: 0,
        }),
      }),
    ),
    true,
  );

  // Backward compatibility for users logged in before hasSessionHint existed
  assert.equal(
    readPersistedSessionHint(
      createMemoryStorage({
        [AUTH_STORAGE_KEY]: JSON.stringify({
          state: { isAuthenticated: true },
          version: 0,
        }),
      }),
    ),
    true,
  );
});

test("readPersistedSessionHint fails safely on malformed JSON", () => {
  assert.equal(
    readPersistedSessionHint(
      createMemoryStorage({ [AUTH_STORAGE_KEY]: "{bad-json" }),
    ),
    false,
  );
});

test("shouldAttemptSilentRefresh skips refresh for anonymous guests and after logout/expiry", () => {
  // Anonymous guest (never logged in)
  assert.equal(
    shouldAttemptSilentRefresh({
      accessToken: null,
      isAuthenticated: false,
      hasSessionHint: false,
      persistedHint: false,
    }),
    false,
  );

  // Logged out or expired refresh cleared hint -> next load does NOT call refresh
  const afterLogoutStorage = createMemoryStorage({
    [AUTH_STORAGE_KEY]: JSON.stringify({
      state: { isAuthenticated: false, hasSessionHint: false },
      version: 0,
    }),
  });
  assert.equal(
    shouldAttemptSilentRefresh({
      accessToken: null,
      isAuthenticated: false,
      hasSessionHint: false,
      persistedHint: readPersistedSessionHint(afterLogoutStorage),
    }),
    false,
  );
});

test("shouldAttemptSilentRefresh allows silent refresh when session hint exists and no access token is in memory", () => {
  // Reloaded tab of a logged-in user (memory token gone, persisted hint true)
  assert.equal(
    shouldAttemptSilentRefresh({
      accessToken: null,
      isAuthenticated: false,
      hasSessionHint: false,
      persistedHint: true,
    }),
    true,
  );

  // Already has access token in memory -> no redundant refresh needed
  assert.equal(
    shouldAttemptSilentRefresh({
      accessToken: "jwt-in-memory",
      isAuthenticated: true,
      hasSessionHint: true,
      persistedHint: true,
    }),
    false,
  );
});
