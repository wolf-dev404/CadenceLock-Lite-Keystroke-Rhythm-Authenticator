/**
 * timing.js - keystroke timing capture for CadenceLock.
 * Uses performance.now() for high-resolution timestamps.
 * Captures printable single-character keydown events and keeps
 * timestamps synchronized with the input value (including backspace).
 */

const IS_PRINTABLE_KEY = (key) => typeof key === 'string' && key.length === 1;

function createTimingTracker(inputEl) {
  let timestamps = []; // performance.now() per character currently in the input
  let lastValue = inputEl ? inputEl.value : '';

  function reset() {
    timestamps = [];
    pendingTimestamp = null;
    if (inputEl) inputEl.value = '';
    lastValue = inputEl ? '' : '';
  }

  function getTimestamps() {
    return timestamps.slice();
  }

  function getValue() {
    return inputEl ? inputEl.value : lastValue;
  }

  function getCharCount() {
    return getValue().length;
  }

  /**
   * Compute inter-key intervals (ms) between consecutive timestamps.
   * Returns [] when fewer than 2 timestamps exist.
   */
  function getIntervals() {
    if (!Array.isArray(timestamps) || timestamps.length < 2) return [];
    const intervals = [];
    for (let i = 1; i < timestamps.length; i++) {
      const delta = timestamps[i] - timestamps[i - 1];
      // Guard against corrupted/out-of-order data; keep numeric output only.
      intervals.push(Number.isFinite(delta) && delta >= 0 ? delta : 0);
    }
    return intervals;
  }

  function setLastValueFromInput() {
    lastValue = inputEl ? inputEl.value : lastValue;
  }

  /**
   * Reconcile timestamps with the current input value after any input change.
   * This is the source of truth for keeping timing state in sync.
   *
   * Uses a common-prefix/common-suffix diff so it handles insertions,
   * deletions, selection replacements (including select-all + type), and
   * backspace/delete correctly. For inserted characters we use the pending
   * keydown timestamp when available.
   */
  let pendingTimestamp = null;

  function handleKeyDown(event) {
    // Only care about real character input on our target.
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    if (event.repeat) return; // ignore held-key repeats
    if (!IS_PRINTABLE_KEY(event.key)) return; // ignores Shift, Backspace, Enter, etc.

    // Record a pending timestamp for this character. It will be committed
    // only when the input value actually gains characters.
    pendingTimestamp = performance.now();
  }

  function handleBeforeInput(event) {
    // Block paste/drop and other non-typed insertions to keep timing honest.
    const blockedTypes = ['insertFromPaste', 'insertFromDrop', 'insertReplacementText', 'insertFromYank'];
    if (blockedTypes.includes(event.inputType)) {
      event.preventDefault();
      pendingTimestamp = null;
      return;
    }
    // For multi-character inserts that aren't paste/drop (rare), be safe.
    if (event.inputType === 'insertText' && typeof event.data === 'string' && event.data.length > 1) {
      event.preventDefault();
      pendingTimestamp = null;
    }
  }

  function handlePaste(event) {
    event.preventDefault();
    pendingTimestamp = null;
  }

  function handleDrop(event) {
    event.preventDefault();
    pendingTimestamp = null;
  }

  function handleInput(_event) {
    const newValue = inputEl.value;
    const oldValue = lastValue;
    const oldLen = oldValue.length;
    const newLen = newValue.length;

    // Find common prefix
    let prefix = 0;
    while (prefix < oldLen && prefix < newLen && oldValue[prefix] === newValue[prefix]) {
      prefix++;
    }

    // Find common suffix (not overlapping prefix)
    let suffix = 0;
    while (
      suffix < (oldLen - prefix) &&
      suffix < (newLen - prefix) &&
      oldValue[oldLen - 1 - suffix] === newValue[newLen - 1 - suffix]
    ) {
      suffix++;
    }

    const removedCount = oldLen - prefix - suffix;
    const insertedCount = newLen - prefix - suffix;

    if (insertedCount > 1) {
      // Multi-char insertion (blocked by beforeinput, but be defensive).
      // Reset timing to avoid silently corrupting data.
      timestamps = [];
      pendingTimestamp = null;
      lastValue = newValue;
      return;
    }

    if (removedCount > 0) {
      timestamps.splice(prefix, removedCount);
    }

    if (insertedCount === 1) {
      const ts = (pendingTimestamp !== null && Number.isFinite(pendingTimestamp))
        ? pendingTimestamp
        : performance.now(); // fallback for rare cases (e.g. autofill-like single insert)
      timestamps.splice(prefix, 0, ts);
    }

    // Safety: keep arrays in lockstep with the actual value.
    if (timestamps.length !== newValue.length) {
      if (timestamps.length > newValue.length) {
        timestamps = timestamps.slice(0, newValue.length);
      } else {
        // Missing timestamps (unexpected). Reset to avoid corrupt data.
        timestamps = [];
      }
    }

    pendingTimestamp = null;
    lastValue = newValue;
  }

  function attach() {
    if (!inputEl) return;
    inputEl.addEventListener('keydown', handleKeyDown);
    inputEl.addEventListener('beforeinput', handleBeforeInput);
    inputEl.addEventListener('input', handleInput);
    inputEl.addEventListener('paste', handlePaste);
    inputEl.addEventListener('drop', handleDrop);
    lastValue = inputEl.value || '';
    // If input already has value (unlikely), we can't recover timing; clear it.
    if (lastValue.length > 0 && timestamps.length === 0) {
      // keep value but no timestamps; user should reset for clean capture
    }
  }

  function detach() {
    if (!inputEl) return;
    inputEl.removeEventListener('keydown', handleKeyDown);
    inputEl.removeEventListener('beforeinput', handleBeforeInput);
    inputEl.removeEventListener('input', handleInput);
    inputEl.removeEventListener('paste', handlePaste);
    inputEl.removeEventListener('drop', handleDrop);
  }

  return {
    attach,
    detach,
    reset,
    getTimestamps,
    getIntervals,
    getValue,
    getCharCount,
    setLastValueFromInput,
  };
}

window.CadenceLock = window.CadenceLock || {};
window.CadenceLock.createTimingTracker = createTimingTracker;
