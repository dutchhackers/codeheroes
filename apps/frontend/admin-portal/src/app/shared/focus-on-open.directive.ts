import { afterNextRender, DestroyRef, Directive, ElementRef, inject } from '@angular/core';

/**
 * Moves focus to the host element once it has rendered, so a dialog's own keyboard handlers
 * (such as Escape) work right away instead of only after the user tabs into it. When the host
 * goes away, focus returns to the control that had it before, unless focus has moved elsewhere.
 * The host needs a tabindex; the focus outline is suppressed because the host is a backdrop.
 */
@Directive({
  selector: '[adminFocusOnOpen]',
  standalone: true,
  host: { style: 'outline: none' },
})
export class FocusOnOpenDirective {
  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    let previous: HTMLElement | null = null;

    afterNextRender(() => {
      previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      element.focus({ preventScroll: true });
    });

    inject(DestroyRef).onDestroy(() => {
      const active = document.activeElement;
      const focusStillInDialog = !active || active === document.body || element.contains(active);
      if (previous?.isConnected && focusStillInDialog) {
        previous.focus({ preventScroll: true });
      }
    });
  }
}
