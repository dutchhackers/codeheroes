import { TestBed } from '@angular/core/testing';
import { NavigationEnd, NavigationError, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { clearChunkReloadOnNavigationEnd, isChunkLoadError, recoverFromChunkLoadError } from './chunk-load-recovery';

class MemoryStorage {
  #items = new Map<string, string>();
  getItem(key: string): string | null {
    return this.#items.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.#items.set(key, value);
  }
  removeItem(key: string): void {
    this.#items.delete(key);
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
    const navigate = jest.fn();

    const reloaded = recoverFromChunkLoadError(new NavigationError(1, '/projects', chunkError), new MemoryStorage(), navigate);

    expect(reloaded).toBe(true);
    expect(navigate).toHaveBeenCalledWith('/projects');
  });

  it('does not reload the same URL again before a navigation has succeeded, however long it takes', () => {
    const storage = new MemoryStorage();
    const navigate = jest.fn();

    recoverFromChunkLoadError(new NavigationError(1, '/projects', chunkError), storage, navigate);
    const reloaded = recoverFromChunkLoadError(new NavigationError(2, '/projects', chunkError), storage, navigate);

    expect(reloaded).toBe(false);
    expect(navigate).toHaveBeenCalledTimes(1);
  });

  it('does nothing when storage is unavailable or throws', () => {
    const navigate = jest.fn();
    const throwing = {
      getItem: () => {
        throw new DOMException('blocked', 'SecurityError');
      },
      setItem: jest.fn(),
      removeItem: jest.fn(),
    };

    expect(recoverFromChunkLoadError(new NavigationError(1, '/projects', chunkError), null, navigate)).toBe(false);
    expect(recoverFromChunkLoadError(new NavigationError(1, '/projects', chunkError), throwing, navigate)).toBe(false);
    expect(navigate).not.toHaveBeenCalled();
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

describe('clearChunkReloadOnNavigationEnd', () => {
  it('lets a later deploy be recovered after a navigation succeeded', () => {
    const events = new Subject<unknown>();
    TestBed.configureTestingModule({ providers: [{ provide: Router, useValue: { events } }] });
    const storage = new MemoryStorage();
    const navigate = jest.fn();
    TestBed.runInInjectionContext(() => clearChunkReloadOnNavigationEnd(storage));

    recoverFromChunkLoadError(new NavigationError(1, '/projects', chunkError), storage, navigate);
    events.next(new NavigationEnd(2, '/projects', '/projects'));
    const reloaded = recoverFromChunkLoadError(new NavigationError(3, '/projects', chunkError), storage, navigate);

    expect(reloaded).toBe(true);
    expect(navigate).toHaveBeenCalledTimes(2);
  });
});
