import assert from "node:assert/strict";
import test from "node:test";
import {
  INITIAL_SELECTED_INDEX,
  getNextSelectedIndex,
  resolveEnterSelectedIndex,
} from "../../lib/search/command-palette-nav";

test("first ArrowDown from initial state selects item 0 (single article + view-all)", () => {
  // Scenario from smart-search Test 4: 1 matching post (index 0) + "View all" (index 1)
  const length = 2;
  const afterFirstDown = getNextSelectedIndex(
    INITIAL_SELECTED_INDEX,
    length,
    "down",
  );
  assert.equal(afterFirstDown, 0);
  assert.equal(resolveEnterSelectedIndex(afterFirstDown, length), 0);

  // Second ArrowDown moves to "View all results" (index 1)
  const afterSecondDown = getNextSelectedIndex(afterFirstDown, length, "down");
  assert.equal(afterSecondDown, 1);
  assert.equal(resolveEnterSelectedIndex(afterSecondDown, length), 1);

  // Third ArrowDown wraps back to index 0
  const afterThirdDown = getNextSelectedIndex(afterSecondDown, length, "down");
  assert.equal(afterThirdDown, 0);
});

test("ArrowUp from initial state or index 0 wraps to last item", () => {
  assert.equal(getNextSelectedIndex(INITIAL_SELECTED_INDEX, 3, "up"), 2);
  assert.equal(getNextSelectedIndex(0, 3, "up"), 2);
  assert.equal(getNextSelectedIndex(2, 3, "up"), 1);
  assert.equal(getNextSelectedIndex(1, 3, "up"), 0);
});

test("Enter without prior ArrowDown activates top result (index 0)", () => {
  assert.equal(resolveEnterSelectedIndex(INITIAL_SELECTED_INDEX, 2), 0);
  assert.equal(resolveEnterSelectedIndex(INITIAL_SELECTED_INDEX, 1), 0);
});

test("empty item list always stays unselected (-1)", () => {
  assert.equal(getNextSelectedIndex(INITIAL_SELECTED_INDEX, 0, "down"), -1);
  assert.equal(getNextSelectedIndex(INITIAL_SELECTED_INDEX, 0, "up"), -1);
  assert.equal(resolveEnterSelectedIndex(INITIAL_SELECTED_INDEX, 0), -1);
});
