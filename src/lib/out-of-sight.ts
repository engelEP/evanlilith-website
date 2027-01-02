/** An open dialog hides the page behind it from assistive technology. */
const BEHIND_DIALOG_SELECTOR = '[aria-hidden="true"]';

/**
 * Whether nobody can be looking at the element: its tab is in the background,
 * or a dialog covers it. What moves on its own waits meanwhile.
 */
export function isOutOfSight(element: Element): boolean {
  return document.hidden || element.closest(BEHIND_DIALOG_SELECTOR) !== null;
}
