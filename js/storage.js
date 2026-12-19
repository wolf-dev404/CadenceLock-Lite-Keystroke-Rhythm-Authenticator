/**
 * storage.js - LocalStorage persistence for CadenceLock profile and auth history.
 */

const STORAGE_KEY = 'cadenceLockProfile';
const HISTORY_KEY = 'cadenceLockHistory';
const MAX_HISTORY = 5;

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isFiniteNumber(n) {
  return typeof n === 'number' && Number.isFinite(n);
}

function isValidProfileShape(profile) {
  if (!isPlainObject(profile)) return false;
  if (typeof profile.passphrase !== 'string' || profile.passphrase.length === 0) return false;
  if (!Array.isArray(profile.intervals) || profile.intervals.length === 0) return false;
  if (!profile.intervals.every(isFiniteNumber)) return false;
  if (!isFiniteNumber(profile.sampleCount) || profile.sampleCount < 1) return false;
  if (typeof profile.createdAt !== 'string') return false;
  return true;
}

function saveProfile(profile) {
  if (!isValidProfileShape(profile)) {
    return { ok: false, error: 'Invalid profile shape; nothing saved.' };
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    return { ok: true };
  } catch (err) {
    return { ok: false, error: 'Could not save profile: ' + (err && err.message ? err.message : 'unknown error') };
  }
}

function loadProfile() {
  let raw;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch (err) {
    return { ok: false, profile: null, error: 'Could not access LocalStorage.' };
  }
  if (raw === null) return { ok: true, profile: null };
  try {
    const parsed = JSON.parse(raw);
    if (!isValidProfileShape(parsed)) {
      // Malformed/corrupted data: ignore safely.
      return { ok: true, profile: null, error: 'Stored profile was malformed and was ignored.' };
    }
    return { ok: true, profile: parsed };
  } catch (err) {
    return { ok: true, profile: null, error: 'Stored profile was corrupted JSON and was ignored.' };
  }
}

function clearProfile() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: 'Could not clear profile.' };
  }
}

function getStorageKey() {
  return STORAGE_KEY;
}

function isValidHistoryEntry(entry) {
  return isPlainObject(entry)
    && typeof entry.timestamp === 'string'
    && isFiniteNumber(entry.similarity)
    && typeof entry.success === 'boolean';
}

function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (raw === null) return { ok: true, history: [] };
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return { ok: true, history: [], error: 'Stored history was malformed and was ignored.' };
    const clean = parsed.filter(isValidHistoryEntry).slice(0, MAX_HISTORY);
    return { ok: true, history: clean };
  } catch (err) {
    return { ok: true, history: [], error: 'Stored history was corrupted and was ignored.' };
  }
}

function saveHistoryEntry(entry) {
  if (!isValidHistoryEntry(entry)) {
    return { ok: false, error: 'Invalid history entry.' };
  }
  const current = loadHistory();
  const next = [entry, ...(current.ok ? current.history : [])].slice(0, MAX_HISTORY);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    return { ok: true, history: next };
  } catch (err) {
    return { ok: false, error: 'Could not save history.', history: current.ok ? current.history : [] };
  }
}

function clearHistory() {
  try {
    localStorage.removeItem(HISTORY_KEY);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: 'Could not clear history.' };
  }
}

function getHistoryKey() {
  return HISTORY_KEY;
}

window.CadenceLock = window.CadenceLock || {};
window.CadenceLock.saveProfile = saveProfile;
window.CadenceLock.loadProfile = loadProfile;
window.CadenceLock.clearProfile = clearProfile;
window.CadenceLock.getStorageKey = getStorageKey;
window.CadenceLock.loadHistory = loadHistory;
window.CadenceLock.saveHistoryEntry = saveHistoryEntry;
window.CadenceLock.clearHistory = clearHistory;
window.CadenceLock.getHistoryKey = getHistoryKey;
