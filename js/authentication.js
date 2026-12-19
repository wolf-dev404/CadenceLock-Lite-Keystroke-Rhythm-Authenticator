/**
 * authentication.js - deterministic rhythm similarity scoring.
 *
 * Formula (per interval):
 *   intervalScore = Math.max(0, 1 - Math.abs(actual - expected) / (expected * tolerance)) * 100
 * Final similarity = average of all interval scores.
 */

const DEFAULT_TOLERANCE = 0.35; // reasonable default; UI can override later

function isFiniteNumber(n) {
  return typeof n === 'number' && Number.isFinite(n);
}

function clamp01(n) {
  if (n < 0) return 0;
  if (n > 1) return 1;
  return n;
}

/**
 * Score a single interval against the expected interval.
 */
function scoreInterval(actual, expected, tolerance = DEFAULT_TOLERANCE) {
  if (!isFiniteNumber(actual) || !isFiniteNumber(expected) || !isFiniteNumber(tolerance)) {
    return { score: 0, valid: false, reason: 'invalid-number' };
  }
  if (tolerance <= 0) {
    return { score: 0, valid: false, reason: 'invalid-tolerance' };
  }
  if (expected === 0) {
    // Avoid division by zero. Exact match is perfect; otherwise no match.
    if (actual === 0) return { score: 100, valid: true, reason: 'exact-zero' };
    return { score: 0, valid: true, reason: 'expected-zero-mismatch' };
  }
  const denominator = Math.abs(expected * tolerance);
  if (denominator === 0) {
    return { score: actual === expected ? 100 : 0, valid: true, reason: 'zero-denominator' };
  }
  const ratio = Math.abs(actual - expected) / denominator;
  const score = clamp01(1 - ratio) * 100;
  return { score, valid: true, reason: 'ok' };
}

/**
 * Compare two interval arrays and return a similarity report.
 *
 * @param {number[]} actualIntervals
 * @param {number[]} expectedIntervals
 * @param {object} options
 * @param {number} options.tolerance - relative tolerance (e.g. 0.35 = 35%)
 * @returns {object} report
 */
function scoreRhythm(actualIntervals, expectedIntervals, options = {}) {
  const tolerance = isFiniteNumber(options.tolerance) ? options.tolerance : DEFAULT_TOLERANCE;

  const actualIsArray = Array.isArray(actualIntervals);
  const expectedIsArray = Array.isArray(expectedIntervals);

  if (!actualIsArray || !expectedIsArray) {
    return {
      similarity: 0,
      tolerance,
      count: 0,
      matchedCount: 0,
      mismatchedCount: 0,
      lengthMatch: false,
      details: [],
      error: 'invalid-input-arrays',
    };
  }

  if (actualIntervals.length === 0 || expectedIntervals.length === 0) {
    return {
      similarity: 0,
      tolerance,
      count: 0,
      matchedCount: 0,
      mismatchedCount: 0,
      lengthMatch: actualIntervals.length === expectedIntervals.length,
      details: [],
      error: 'empty-intervals',
    };
  }

  const lengthMatch = actualIntervals.length === expectedIntervals.length;
  const count = Math.max(actualIntervals.length, expectedIntervals.length);
  const details = [];
  let total = 0;
  let matchedCount = 0;
  let mismatchedCount = 0;

  for (let i = 0; i < count; i++) {
    const hasActual = i < actualIntervals.length;
    const hasExpected = i < expectedIntervals.length;
    const actual = hasActual ? actualIntervals[i] : null;
    const expected = hasExpected ? expectedIntervals[i] : null;

    if (!hasActual || !hasExpected) {
      details.push({
        index: i,
        actual,
        expected,
        score: 0,
        match: false,
        reason: 'length-mismatch',
      });
      total += 0;
      mismatchedCount++;
      continue;
    }

    const result = scoreInterval(actual, expected, tolerance);
    const score = result.score;
    // Consider a match when the interval is within tolerance window (score > 0)
    // and the numbers were valid.
    const match = result.valid && score >= 60; // practical threshold for per-interval "match" indicator
    details.push({
      index: i,
      actual,
      expected,
      score,
      match,
      reason: result.reason,
    });
    total += score;
    if (match) matchedCount++; else mismatchedCount++;
  }

  const similarity = count > 0 ? total / count : 0;

  return {
    similarity,
    tolerance,
    count,
    matchedCount,
    mismatchedCount,
    lengthMatch,
    details,
    error: null,
  };
}

function getDefaultTolerance() {
  return DEFAULT_TOLERANCE;
}

window.CadenceLock = window.CadenceLock || {};
window.CadenceLock.scoreInterval = scoreInterval;
window.CadenceLock.scoreRhythm = scoreRhythm;
window.CadenceLock.getDefaultTolerance = getDefaultTolerance;
