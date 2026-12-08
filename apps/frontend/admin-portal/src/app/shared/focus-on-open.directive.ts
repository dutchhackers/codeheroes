import { afterNextRender, Directive, ElementRef, inject } from '@angular/core';

/**
 * Moves focus to the host element once it has rendered, so a dialog's own keyboard handlers
 * (such as Escape) work right away instead of only after the user tabs into it.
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
    afterNextRender(() => element.focus({ preventScroll: true }));
  }
}
