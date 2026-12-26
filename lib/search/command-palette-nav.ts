export const INITIAL_SELECTED_INDEX = -1;

/**
 * Computes the next keyboard-selected index in the Command Palette.
 * Starts at -1 (input focused, no item explicitly selected yet) so the
 * first ArrowDown highlights item 0 (e.g. the top matching article),
 * rather than skipping past a single match onto "View all results".
 */
export function getNextSelectedIndex(
  current: number,
  length: number,
  direction: "down" | "up",
): number {
  if (length <= 0) {
    return INITIAL_SELECTED_INDEX;
  }

  if (direction === "down") {
    if (current < 0 || current >= length - 1) {
      return 0;
    }
    return current + 1;
  }

  if (current <= 0 || current >= length) {
    return length - 1;
  }
  return current - 1;
}

/**
 * Resolves which item Enter activates.
 * If the user pressed Enter without ArrowDown/ArrowUp (index === -1),
 * defaults to item 0 (top match or "View all results").
 */
export function resolveEnterSelectedIndex(
  current: number,
  length: number,
): number {
  if (length <= 0) {
    return INITIAL_SELECTED_INDEX;
  }
  if (current >= 0 && current < length) {
    return current;
  }
  return 0;
}
