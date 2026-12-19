/**
 * enrollment.js - reusable enrollment logic for CadenceLock.
 *
 * Workflow:
 * - Set a target passphrase
 * - Record 3 valid attempts where typed text matches the target exactly
 * - Compute average interval per position
 * - Produce a rhythm profile object ready for storage
 */

const REQUIRED_ATTEMPTS = 3;

function isFiniteNumber(n) {
  return typeof n === 'number' && Number.isFinite(n);
}

function cleanIntervals(intervals) {
  if (!Array.isArray(intervals)) return null;
  if (intervals.length === 0) return null;
  if (!intervals.every(isFiniteNumber)) return null;
  return intervals.map((n) => Number(n));
}

function createEnrollmentManager() {
  let targetPassphrase = '';
  let attempts = []; // array of interval arrays

  function resetAttempts() {
    attempts = [];
  }

  function setTargetPassphrase(passphrase) {
    if (typeof passphrase !== 'string') {
      return { ok: false, error: 'Passphrase must be a string.' };
    }
    const trimmed = passphrase; // do not silently trim; spaces may be intentional
    if (trimmed.length < 2) {
      return { ok: false, error: 'Passphrase must be at least 2 characters.' };
    }
    targetPassphrase = trimmed;
    attempts = [];
    return { ok: true, targetPassphrase };
  }

  function getTargetPassphrase() {
    return targetPassphrase;
  }

  function getAttempts() {
    return attempts.map((a) => a.slice());
  }

  function getAttemptCount() {
    return attempts.length;
  }

  function getRequiredAttempts() {
    return REQUIRED_ATTEMPTS;
  }

  function isComplete() {
    return attempts.length >= REQUIRED_ATTEMPTS;
  }

  /**
   * Record one enrollment attempt.
   * @param {string} typedText - the text the user typed
   * @param {number[]} intervals - inter-key intervals for that attempt
   */
  function recordAttempt(typedText, intervals) {
    if (!targetPassphrase) {
      return { ok: false, error: 'Set a target passphrase before recording attempts.' };
    }
    if (isComplete()) {
      return { ok: false, error: 'Enrollment already has 3 attempts. Reset or save the profile.' };
    }
    if (typeof typedText !== 'string' || typedText.length === 0) {
      return { ok: false, error: 'Typed input is empty.' };
    }
    if (typedText !== targetPassphrase) {
      return { ok: false, error: 'Typed passphrase does not match the target passphrase.' };
    }

    const cleaned = cleanIntervals(intervals);
    if (!cleaned) {
      return { ok: false, error: 'No valid timing intervals captured for this attempt.' };
    }

    // For a matching passphrase of length N, we expect N-1 intervals.
    const expectedIntervalCount = targetPassphrase.length - 1;
    if (cleaned.length !== expectedIntervalCount) {
      return {
        ok: false,
        error: `Timing data is incomplete (${cleaned.length} intervals, expected ${expectedIntervalCount}). Please reset and type the passphrase naturally.`,
      };
    }

    // Ensure consistency with prior attempts.
    if (attempts.length > 0 && attempts[0].length !== cleaned.length) {
      return { ok: false, error: 'This attempt does not match previous attempt timing length. Attempt discarded.' };
    }

    attempts.push(cleaned);
    return {
      ok: true,
      attemptNumber: attempts.length,
      attemptsRemaining: Math.max(0, REQUIRED_ATTEMPTS - attempts.length),
      complete: attempts.length >= REQUIRED_ATTEMPTS,
    };
  }

  /**
   * Compute average interval per position across recorded attempts.
   */
  function computeAverageIntervals() {
    if (attempts.length === 0) return [];
    const len = attempts[0].length;
    const averages = [];
    for (let i = 0; i < len; i++) {
      let sum = 0;
      let count = 0;
      for (let a = 0; a < attempts.length; a++) {
        const val = attempts[a][i];
        if (isFiniteNumber(val)) {
          sum += val;
          count++;
        }
      }
      averages.push(count > 0 ? sum / count : 0);
    }
    return averages;
  }

  function buildProfile() {
    if (!targetPassphrase) {
      return { ok: false, error: 'No target passphrase set.' };
    }
    if (attempts.length < REQUIRED_ATTEMPTS) {
      return { ok: false, error: `Need ${REQUIRED_ATTEMPTS} valid attempts before building a profile.` };
    }
    const intervals = computeAverageIntervals();
    if (intervals.length === 0) {
      return { ok: false, error: 'Could not compute rhythm intervals.' };
    }
    const profile = {
      version: 1,
      passphrase: targetPassphrase,
      intervals,
      sampleCount: attempts.length,
      charCount: targetPassphrase.length,
      createdAt: new Date().toISOString(),
      algorithm: {
        name: 'mean-interval-v1',
        toleranceDefault: 0.35,
        unit: 'ms',
      },
    };
    return { ok: true, profile };
  }

  function saveCurrentProfile() {
    const built = buildProfile();
    if (!built.ok) return built;
    const saved = saveProfile(built.profile);
    if (!saved.ok) return saved;
    return { ok: true, profile: built.profile };
  }

  function loadSavedProfile() {
    return loadProfile();
  }

  function clearSavedProfile() {
    return clearProfile();
  }

  function resetAll() {
    targetPassphrase = '';
    attempts = [];
  }

  return {
    setTargetPassphrase,
    getTargetPassphrase,
    recordAttempt,
    getAttempts,
    getAttemptCount,
    getRequiredAttempts,
    isComplete,
    computeAverageIntervals,
    buildProfile,
    saveCurrentProfile,
    loadSavedProfile,
    clearSavedProfile,
    resetAttempts,
    resetAll,
  };
}

window.CadenceLock = window.CadenceLock || {};
window.CadenceLock.createEnrollmentManager = createEnrollmentManager;
