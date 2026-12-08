import { inject } from '@angular/core';
import { NavigationEnd, NavigationError, Router } from '@angular/router';
import { filter } from 'rxjs';

/**
 * Messages browsers use when a lazy chunk cannot be fetched: Chromium, Firefox, Safari and
 * webpack-style chunk errors.
 */
const CHUNK_LOAD_ERROR =
  /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Loading chunk [\w-]+ failed/i;

const RELOAD_KEY = 'codeheroes:chunk-reload';

type ReloadStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export function isChunkLoadError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : typeof error === 'string' ? error : '';
  return CHUNK_LOAD_ERROR.test(message);
}

/**
 * After a deploy, a tab that is already open still runs the previous bundle, whose lazy chunks
 * no longer exist on the server. When a navigation fails on such a chunk, load the target URL
 * from the server once, so the user lands on the page they asked for, on the new version.
 *
 * The attempt is remembered until a navigation succeeds (see `clearChunkReloadOnNavigationEnd`),
 * so a chunk that is really missing fails once more and is then left alone instead of looping.
 *
 * Returns true when a reload was started.
 */
export function recoverFromChunkLoadError(
  event: NavigationError,
  storage: ReloadStorage | null = sessionStorageOrNull(),
  navigate: (url: string) => void = (url) => window.location.assign(url),
): boolean {
  if (!isChunkLoadError(event.error) || !storage) {
    return false;
  }

  try {
    if (storage.getItem(RELOAD_KEY) === event.url) {
      return false;
    }
    storage.setItem(RELOAD_KEY, event.url);
  } catch {
    // Without a place to remember the attempt, a reload could loop: leave the error alone.
    return false;
  }

  navigate(event.url);
  return true;
}

/** Forgets the last reload attempt once a navigation succeeds, so a later deploy is recovered too. */
export function clearChunkReloadOnNavigationEnd(storage: ReloadStorage | null = sessionStorageOrNull()): void {
  if (!storage) {
    return;
  }
  inject(Router)
    .events.pipe(filter((event) => event instanceof NavigationEnd))
    .subscribe(() => {
      try {
        storage.removeItem(RELOAD_KEY);
      } catch {
        // Storage became unavailable; the recovery is optional, so navigation carries on.
      }
    });
}

/** `sessionStorage` itself throws when the browser blocks storage; the recovery is then skipped. */
function sessionStorageOrNull(): ReloadStorage | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}
