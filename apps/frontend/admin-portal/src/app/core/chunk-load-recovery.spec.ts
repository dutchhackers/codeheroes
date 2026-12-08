import { NavigationError } from '@angular/router';
import { isChunkLoadError, recoverFromChunkLoadError } from './chunk-load-recovery';

class MemoryStorage {
  #items = new Map<string, string>();
  getItem(key: string): string | null {
    return this.#items.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.#items.set(key, value);
  }
}

const chunkError = new TypeError('Failed to fetch dynamically imported module: https://example.test/chunk-ABCD1234.js');

describe('isChunkLoadError', () => {
  it.each([
    'Failed to fetch dynamically imported module: https://example.test/chunk-ABCD1234.js',
    'error loading dynamically imported module: https://example.test/chunk-ABCD1234.js',
    'Importing a module script failed.',
    'Loading chunk 123 failed.',
  ])('recognises "%s"', (message) => {
    expect(isChunkLoadError(new Error(message))).toBe(true);
  });

  it('ignores other errors', () => {
    expect(isChunkLoadError(new Error('Cannot match any routes'))).toBe(false);
    expect(isChunkLoadError(undefined)).toBe(false);
  });
});

describe('recoverFromChunkLoadError', () => {
  it('loads the target URL once when a chunk fails to load', () => {
    const storage = new MemoryStorage();
    const navigate = jest.fn();

    const reloaded = recoverFromChunkLoadError(new NavigationError(1, '/projects', chunkError), storage, navigate, 1_000);

    expect(reloaded).toBe(true);
    expect(navigate).toHaveBeenCalledWith('/projects');
  });

  it('does not reload again for the same URL right after a reload', () => {
    const storage = new MemoryStorage();
    const navigate = jest.fn();

    recoverFromChunkLoadError(new NavigationError(1, '/projects', chunkError), storage, navigate, 1_000);
    const reloaded = recoverFromChunkLoadError(new NavigationError(2, '/projects', chunkError), storage, navigate, 3_000);

    expect(reloaded).toBe(false);
    expect(navigate).toHaveBeenCalledTimes(1);
  });

  it('reloads again for a later deploy', () => {
    const storage = new MemoryStorage();
    const navigate = jest.fn();

    recoverFromChunkLoadError(new NavigationError(1, '/projects', chunkError), storage, navigate, 1_000);
    const reloaded = recoverFromChunkLoadError(new NavigationError(2, '/projects', chunkError), storage, navigate, 60_000);

    expect(reloaded).toBe(true);
    expect(navigate).toHaveBeenCalledTimes(2);
  });

  it('leaves other navigation errors alone', () => {
    const navigate = jest.fn();

    const reloaded = recoverFromChunkLoadError(
      new NavigationError(1, '/projects', new Error('Cannot match any routes')),
      new MemoryStorage(),
      navigate,
    );

    expect(reloaded).toBe(false);
    expect(navigate).not.toHaveBeenCalled();
  });
});
