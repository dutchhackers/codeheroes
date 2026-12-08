import { NavigationError } from '@angular/router';

/**
 * Messages browsers use when a lazy chunk cannot be fetched: Chromium, Firefox, Safari and
 * webpack-style chunk errors.
 */
const CHUNK_LOAD_ERROR =
  /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Loading chunk [\w-]+ failed/i;

const RELOAD_KEY = 'codeheroes:chunk-reload';

/** A second failure for the same URL within this window is not retried, to avoid a reload loop. */
const RELOAD_WINDOW_MS = 10_000;

export function isChunkLoadError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : typeof error === 'string' ? error : '';
  return CHUNK_LOAD_ERROR.test(message);
}

/**
 * After a deploy, a tab that is already open still runs the previous bundle, whose lazy chunks
 * no longer exist on the server. When a navigation fails on such a chunk, load the target URL
 * from the server once, so the user lands on the page they asked for, on the new version.
 *
 * Returns true when a reload was started.
 */
export function recoverFromChunkLoadError(
  event: NavigationError,
  storage: Pick<Storage, 'getItem' | 'setItem'> = sessionStorage,
  navigate: (url: string) => void = (url) => window.location.assign(url),
  now: number = Date.now(),
): boolean {
  if (!isChunkLoadError(event.error)) {
    return false;
  }

  const previous = parseAttempt(storage.getItem(RELOAD_KEY));
  if (previous && previous.url === event.url && now - previous.at < RELOAD_WINDOW_MS) {
    return false;
  }

  storage.setItem(RELOAD_KEY, JSON.stringify({ url: event.url, at: now }));
  navigate(event.url);
  return true;
}

function parseAttempt(value: string | null): { url: string; at: number } | null {
  if (!value) {
    return null;
  }
  try {
    const parsed = JSON.parse(value);
    return typeof parsed?.url === 'string' && typeof parsed?.at === 'number' ? parsed : null;
  } catch {
    return null;
  }
}
