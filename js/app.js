/**
 * app.js - Phase 3 CadenceLock UI wiring.
 * Connects timing, enrollment, scoring, and storage to the premium dashboard UI.
 * Preserves Phase 1/2 logic; adds visualization and polished interactions.
 */
import { createTimingTracker } from './timing.js';
import { createEnrollmentManager } from './enrollment.js';
import { scoreRhythm } from './authentication.js';
import { loadProfile, clearProfile, getStorageKey, loadHistory, saveHistoryEntry, clearHistory } from './storage.js';

const ACCEPTANCE_THRESHOLD = 70;
const DEFAULT_TOLERANCE_PERCENT = 30;
const MIN_TOLERANCE_PERCENT = 5;
const MAX_TOLERANCE_PERCENT = 100;

function $(id) { return document.getElementById(id); }

function clamp(n, min, max) { return Math.min(max, Math.max(min, n)); }

function formatMs(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '—';
  return value.toFixed(0);
}

function formatMsPrecise(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '—';
  return value.toFixed(2);
}

function formatTimestamp(iso) {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString([], { month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' });
  } catch (_e) {
    return iso;
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function setMessage(el, text, kind) {
  if (!el) return;
  el.className = 'message ' + (kind || 'info');
  const textEl = el.querySelector('.message-text');
  if (textEl) textEl.textContent = text;
  else el.textContent = text;
}

function isTypingContext(target) {
  if (!target) return false;
  const tag = (target.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
  if (target.isContentEditable) return true;
  return false;
}

function init() {
  // Core state/wiring
  const enrollTracker = createTimingTracker($('enrollTypingInput'));
  const authTracker = createTimingTracker($('authTypingInput'));
  const enrollment = createEnrollmentManager();
  let lastAuthComparison = null;
  let currentMode = 'enroll';

  // Elements
  const tabEnroll = $('tabEnroll');
  const tabAuth = $('tabAuth');
  const enrollMode = $('enrollMode');
  const authMode = $('authMode');

  const systemStatusDot = $('systemStatusDot');
  const systemStatusText = $('systemStatusText');
  const profileBadgeDot = $('profileBadgeDot');
  const profileBadgeText = $('profileBadgeText');
  const storageStatus = $('storageStatus');

  // Enrollment
  const enrollPassphraseInput = $('enrollPassphraseInput');
  const setPassphraseBtn = $('setPassphraseBtn');
  const enrollTypingInput = $('enrollTypingInput');
  const recordAttemptBtn = $('recordAttemptBtn');
  const resetEnrollInputBtn = $('resetEnrollInputBtn');
  const restartEnrollmentBtn = $('restartEnrollmentBtn');
  const clearProfileBtn = $('clearProfileBtn');
  const targetPassphraseDisplay = $('targetPassphraseDisplay');
  const attemptProgressDisplay = $('attemptProgressDisplay');
  const currentAttemptDisplay = $('currentAttemptDisplay');
  const attemptLabelInline = $('attemptLabelInline');
  const enrollMessage = $('enrollMessage');
  const enrollStateMeta = $('enrollStateMeta');
  const enrollLiveMeta = $('enrollLiveMeta');
  const enrollLiveViz = $('enrollLiveViz');
  const enrollCharCount = $('enrollCharCount');
  const enrollTargetCharCount = $('enrollTargetCharCount');
  const enrollTypingProgress = $('enrollTypingProgress');
  const enrollProgressFill = $('enrollProgressFill');
  const enrollKeystrokePulse = $('enrollKeystrokePulse');

  // Auth
  const authPassphraseDisplay = $('authPassphraseDisplay');
  const toleranceSlider = $('toleranceSlider');
  const toleranceLabel = $('toleranceLabel');
  const toleranceValueDisplay = $('toleranceValueDisplay');
  const authTypingInput = $('authTypingInput');
  const unlockBtn = $('unlockBtn');
  const resetAuthInputBtn = $('resetAuthInputBtn');
  const clearHistoryBtn = $('clearHistoryBtn');
  const authMessage = $('authMessage');
  const authStateMeta = $('authStateMeta');
  const authScoreMeta = $('authScoreMeta');
  const authDecision = $('authDecision');
  const authDecisionIcon = $('authDecisionIcon');
  const authDecisionText = $('authDecisionText');
  const authDecisionSub = $('authDecisionSub');
  const decisionScoreValue = $('decisionScoreValue');
  const authCharCount = $('authCharCount');
  const authTargetCharCount = $('authTargetCharCount');
  const authTypingProgress = $('authTypingProgress');
  const authKeystrokePulse = $('authKeystrokePulse');
  const thresholdDisplay = $('thresholdDisplay');

  // Feedback
  const fbPassphrase = $('fbPassphrase');
  const fbSimilarity = $('fbSimilarity');
  const fbThreshold = $('fbThreshold');
  const fbTolerance = $('fbTolerance');
  const fbDecision = $('fbDecision');
  const fbIntervals = $('fbIntervals');

  // Viz / profile / history
  const comparisonViz = $('comparisonViz');
  const comparisonMeta = $('comparisonMeta');
  const vizOverallSimilarity = $('vizOverallSimilarity');
  const vizMatchedCount = $('vizMatchedCount');
  const vizMismatchCount = $('vizMismatchCount');
  const profileMeta = $('profileMeta');
  const profileStatusValue = $('profileStatusValue');
  const profileLengthValue = $('profileLengthValue');
  const profileSamplesValue = $('profileSamplesValue');
  const profileIntervalsValue = $('profileIntervalsValue');
  const profileNote = $('profileNote');
  const historyList = $('historyList');
  const historyMeta = $('historyMeta');

  function getProfile() {
    const loaded = loadProfile();
    return loaded.ok ? loaded.profile : null;
  }

  function setSystemStatus(text, level) {
    systemStatusText.textContent = text;
    systemStatusDot.className = 'status-indicator ' + (level || '');
  }

  function getTolerance() {
    const raw = Number(toleranceSlider.value);
    return clamp(Number.isFinite(raw) ? raw : DEFAULT_TOLERANCE_PERCENT, MIN_TOLERANCE_PERCENT, MAX_TOLERANCE_PERCENT);
  }
  function getToleranceRatio() { return getTolerance() / 100; }

  function updateToleranceUI() {
    const v = getTolerance();
    toleranceLabel.textContent = String(v);
    toleranceValueDisplay.textContent = `${v}%`;
    fbTolerance.textContent = `${v}%`;
    const pct = ((v - MIN_TOLERANCE_PERCENT) / (MAX_TOLERANCE_PERCENT - MIN_TOLERANCE_PERCENT)) * 100;
    toleranceSlider.style.setProperty('--pct', pct + '%');
  }

  function pulse(el) {
    if (!el) return;
    el.classList.remove('pulse');
    // force reflow to restart animation
    void el.offsetWidth;
    el.classList.add('pulse');
  }

  function updateTypingProgress(inputEl, progressEl, charCountEl, targetLen) {
    const len = inputEl.value.length;
    if (charCountEl) charCountEl.textContent = String(len);
    const pct = targetLen > 0 ? Math.min(100, (len / targetLen) * 100) : 0;
    if (progressEl) progressEl.style.width = pct + '%';
  }

  function renderEnrollLive() {
    const value = enrollTracker.getValue();
    const intervals = enrollTracker.getIntervals();
    const target = enrollment.getTargetPassphrase();
    const targetLen = target ? target.length : 0;

    enrollCharCount.textContent = String(value.length);
    enrollTargetCharCount.textContent = String(targetLen);
    updateTypingProgress(enrollTypingInput, enrollTypingProgress, enrollCharCount, targetLen);
    enrollLiveMeta.textContent = `${value.length} char${value.length === 1 ? '' : 's'} · ${intervals.length} interval${intervals.length === 1 ? '' : 's'}`;

    renderLiveViz(enrollLiveViz, {
      actualIntervals: intervals,
      expectedIntervals: null,
      labelPrefix: 'I',
      emptyTitle: 'No timing captured yet',
      emptyText: target ? 'Start typing the passphrase to see live inter-key intervals.' : 'Set a passphrase, then type to see live intervals.',
      showExpected: false
    });
  }

  function renderAuthLive() {
    const profile = getProfile();
    const value = authTracker.getValue();
    const intervals = authTracker.getIntervals();
    const targetLen = profile ? profile.passphrase.length : 0;
    authCharCount.textContent = String(value.length);
    authTargetCharCount.textContent = String(targetLen);
    updateTypingProgress(authTypingInput, authTypingProgress, authCharCount, targetLen);

    // Live auth preview in main comparison viz (only when no completed comparison is being shown for this input session? keep simple)
    // We show live preview when user is typing and no fresh comparison result was just produced, or always update live preview section feel.
    // To keep UX clear: if there's no last comparison, show live preview. If there is, show comparison but also allow live typing to preview by replacing on input.
  }

  function getIntervalQuality(score, hasScore) {
    if (!hasScore) return { cls: 'neutral', label: 'Live' };
    if (score >= 75) return { cls: 'good', label: 'Match' };
    if (score >= 40) return { cls: 'warn', label: 'Close' };
    return { cls: 'bad', label: 'Miss' };
  }

  function buildVizRowsHTML(items, showExpected) {
    const maxVal = Math.max(1, ...items.map(it => Math.max(
      Number.isFinite(it.expected) ? it.expected : 0,
      Number.isFinite(it.actual) ? it.actual : 0
    )));
    return items.map((it, idx) => {
      const hasExpected = showExpected && Number.isFinite(it.expected);
      const hasActual = Number.isFinite(it.actual);
      const hasScore = Number.isFinite(it.score);
      const quality = getIntervalQuality(it.score, hasScore);
      const expectedPct = hasExpected ? (it.expected / maxVal) * 100 : 0;
      const actualPct = hasActual ? (it.actual / maxVal) * 100 : 0;
      const scoreText = hasScore ? `${it.score.toFixed(0)}%` : '—';
      const tagText = hasScore ? (it.match ? 'Match' : (it.score >= 40 ? 'Close' : 'Miss')) : 'Live';
      const tagClass = hasScore ? (it.match ? 'good' : (it.score >= 40 ? 'warn' : 'bad')) : 'neutral';
      const scoreClass = hasScore ? (it.match ? 'good' : (it.score >= 40 ? 'warn' : 'bad')) : 'neutral';

      return `
        <div class="viz-row">
          <div class="viz-row-label">#${idx + 1}<span>int</span></div>
          <div class="viz-bars">
            ${showExpected ? `
            <div class="viz-bar-track" aria-label="Expected interval ${idx + 1}">
              <div class="viz-bar expected" data-width="${expectedPct.toFixed(2)}" style="width:0%"></div>
            </div>` : ''}
            <div class="viz-bar-track" aria-label="Actual interval ${idx + 1}">
              <div class="viz-bar actual ${quality.cls}" data-width="${actualPct.toFixed(2)}" style="width:0%"></div>
            </div>
            <div class="viz-values">
              <span class="v-expected">${showExpected ? `Expected ${formatMs(it.expected)} ms` : 'Live capture'}</span>
              <span class="v-actual">Actual ${hasActual ? formatMs(it.actual) + ' ms' : '—'}</span>
            </div>
          </div>
          <div class="viz-score">
            <span class="viz-score-pct ${scoreClass}">${scoreText}</span>
            <span class="viz-score-tag ${tagClass}">${tagText}</span>
          </div>
        </div>`;
    }).join('');
  }

  function animateVizBars(container) {
    const bars = container.querySelectorAll('.viz-bar[data-width]');
    bars.forEach((bar) => { bar.style.width = '0%'; });
    requestAnimationFrame(() => {
      bars.forEach((bar) => {
        const w = bar.getAttribute('data-width');
        bar.style.width = (w || '0') + '%';
      });
    });
  }

  function renderVizEmpty(container, title, text) {
    container.innerHTML = `
      <div class="viz-empty">
        <div class="viz-empty-icon" aria-hidden="true">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none"><path d="M3 20h18M5 16V9m4 7V5m4 11v-7m4 7V7" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>
        </div>
        <p class="viz-empty-title">${escapeHtml(title)}</p>
        <p class="viz-empty-text">${escapeHtml(text)}</p>
      </div>`;
  }

  function renderLiveViz(container, { actualIntervals, expectedIntervals, emptyTitle, emptyText, showExpected }) {
    const actual = Array.isArray(actualIntervals) ? actualIntervals : [];
    const expected = Array.isArray(expectedIntervals) ? expectedIntervals : [];
    const hasActual = actual.length > 0;
    const hasExpected = showExpected && expected.length > 0;

    if (!hasActual && !hasExpected) {
      renderVizEmpty(container, emptyTitle, emptyText);
      return;
    }

    // Build items. If both exist, compute provisional per-interval scores using real scoring function.
    let items = [];
    if (hasExpected && hasActual) {
      const report = scoreRhythm(actual, expected, { tolerance: getToleranceRatio() });
      items = report.details.map((d) => ({
        expected: d.expected,
        actual: d.actual,
        score: d.score,
        match: d.match
      }));
    } else if (hasExpected) {
      items = expected.map((v) => ({ expected: v, actual: null, score: null, match: false }));
    } else {
      items = actual.map((v) => ({ expected: null, actual: v, score: null, match: false }));
    }

    container.innerHTML = `<div class="viz-rows">${buildVizRowsHTML(items, hasExpected)}</div>`;
    animateVizBars(container);
  }

  function renderComparisonResultViz(result) {
    if (!result || !result.passphraseMatch || !Array.isArray(result.details) || result.details.length === 0) {
      if (result && result.passphraseMatch === false) {
        renderVizEmpty(comparisonViz, 'Passphrase did not match', 'Rhythm comparison is shown only when the entered passphrase matches the enrolled passphrase.');
        comparisonMeta.textContent = 'Passphrase mismatch';
        vizOverallSimilarity.textContent = '—';
        vizOverallSimilarity.className = 'viz-summary-v';
        vizMatchedCount.textContent = '—';
        vizMismatchCount.textContent = '—';
        return;
      }
      renderVizEmpty(comparisonViz, 'No comparison yet', 'Authenticate to compare your live typing rhythm against the enrolled profile.');
      comparisonMeta.textContent = 'No comparison yet';
      vizOverallSimilarity.textContent = '—';
      vizOverallSimilarity.className = 'viz-summary-v';
      vizMatchedCount.textContent = '—';
      vizMismatchCount.textContent = '—';
      return;
    }

    const items = result.details.map((d) => ({
      expected: d.expected,
      actual: d.actual,
      score: d.score,
      match: d.match
    }));
    comparisonViz.innerHTML = `<div class="viz-rows">${buildVizRowsHTML(items, true)}</div>`;
    animateVizBars(comparisonViz);

    comparisonMeta.textContent = `Similarity ${result.similarity.toFixed(2)}%`;
    vizOverallSimilarity.textContent = `${result.similarity.toFixed(2)}%`;
    vizOverallSimilarity.className = 'viz-summary-v ' + (result.success ? 'good' : 'bad');
    const matched = result.details.filter(d => d.match).length;
    const mismatched = result.details.length - matched;
    vizMatchedCount.textContent = String(matched);
    vizMismatchCount.textContent = String(mismatched);
  }

  function refreshProfileUI() {
    const profile = getProfile();

    if (profile) {
      profileBadgeDot.className = 'status-indicator ok';
      profileBadgeText.textContent = 'Enrolled';
      profileMeta.textContent = `Stored: ${getStorageKey()}`;
      storageStatus.textContent = 'Storage: profile loaded';
      storageStatus.className = 'meta-chip subtle';

      authPassphraseDisplay.textContent = `"${profile.passphrase}"`;
      authTypingInput.disabled = false;
      unlockBtn.disabled = false;
      authTypingInput.placeholder = 'Type the enrolled passphrase...';
      authTargetCharCount.textContent = String(profile.passphrase.length);

      profileStatusValue.textContent = 'Enrolled';
      profileStatusValue.className = 'profile-stat-v good';
      profileLengthValue.textContent = `${profile.charCount} chars`;
      profileLengthValue.className = 'profile-stat-v mono';
      profileSamplesValue.textContent = `${profile.sampleCount} / 3`;
      profileSamplesValue.className = 'profile-stat-v mono';
      profileIntervalsValue.textContent = String(Array.isArray(profile.intervals) ? profile.intervals.length : 0);
      profileIntervalsValue.className = 'profile-stat-v mono';
      profileNote.textContent = `Profile created ${formatTimestamp(profile.createdAt)}. Rhythm comparison uses the averaged interval profile.`;

      setSystemStatus('Profile ready', 'ok');
    } else {
      profileBadgeDot.className = 'status-indicator';
      profileBadgeText.textContent = 'Not enrolled';
      profileMeta.textContent = 'LocalStorage: empty';
      storageStatus.textContent = 'Storage: ready';
      storageStatus.className = 'meta-chip subtle';

      authPassphraseDisplay.textContent = '(no profile)';
      authTypingInput.disabled = true;
      unlockBtn.disabled = true;
      authTypingInput.placeholder = 'Enroll a profile first...';
      authTargetCharCount.textContent = '0';

      profileStatusValue.textContent = 'Not enrolled';
      profileStatusValue.className = 'profile-stat-v';
      profileLengthValue.textContent = '—';
      profileLengthValue.className = 'profile-stat-v';
      profileSamplesValue.textContent = '0 / 3';
      profileSamplesValue.className = 'profile-stat-v';
      profileIntervalsValue.textContent = '—';
      profileIntervalsValue.className = 'profile-stat-v';
      profileNote.textContent = 'No profile is stored on this device yet. Complete enrollment to create one.';

      setSystemStatus('Awaiting enrollment', 'warn');
    }

    syncAuthAvailabilityMessage();
  }

  function syncAuthAvailabilityMessage() {
    const profile = getProfile();
    if (!profile) {
      setMessage(authMessage, 'No saved profile found. Complete enrollment to enable authentication.', 'warn');
      setDecisionNeutral('Waiting for enrollment', 'Enroll a profile, then type your passphrase to verify your rhythm.', '—');
      authStateMeta.textContent = 'Locked (no profile)';
      authScoreMeta.textContent = 'No attempt yet';
    } else if (!lastAuthComparison) {
      setMessage(authMessage, 'Profile loaded. Type the passphrase and press Verify & unlock.', 'info');
      setDecisionNeutral('Ready to authenticate', 'Passphrase must match and rhythm similarity must meet the 70% threshold.', '—');
      authStateMeta.textContent = 'Ready';
    }
  }

  function setDecisionNeutral(text, sub, score) {
    authDecision.className = 'decision-banner neutral';
    authDecisionText.textContent = text;
    authDecisionSub.textContent = sub;
    decisionScoreValue.textContent = score;
    authDecisionIcon.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.5"/><path d="M12 8v5l3 2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
  }

  function setDecisionResult(success, text, sub, score) {
    authDecision.className = 'decision-banner ' + (success ? 'success' : 'fail') + ' pop';
    authDecisionText.textContent = text;
    authDecisionSub.textContent = sub;
    decisionScoreValue.textContent = score;
    authDecisionIcon.innerHTML = success
      ? '<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M8 12.5l2.5 2.5L16 9.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.5"/></svg>'
      : '<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.5"/><path d="M9 9l6 6m0-6-6 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
    // remove pop class after animation so it can replay
    window.setTimeout(() => { authDecision.classList.remove('pop'); }, 400);
  }

  function renderAttempts() {
    const attempts = enrollment.getAttempts();
    const count = attempts.length;
    // Update step indicators
    for (let i = 1; i <= 3; i++) {
      const item = $('stepItem' + i);
      const state = $('stepState' + i);
      if (!item || !state) continue;
      item.classList.remove('active', 'done');
      if (i <= count) {
        item.classList.add('done');
        state.textContent = 'Captured';
      } else if (i === count + 1 && enrollment.getTargetPassphrase() && !enrollment.isComplete()) {
        item.classList.add('active');
        state.textContent = 'Current';
      } else {
        state.textContent = 'Pending';
      }
    }
  }

  function syncEnrollmentUI() {
    const target = enrollment.getTargetPassphrase();
    const count = enrollment.getAttemptCount();
    const required = enrollment.getRequiredAttempts();
    const complete = enrollment.isComplete();
    const nextAttempt = Math.min(required, count + 1);

    targetPassphraseDisplay.textContent = target ? `"${target}"` : '(not set)';
    attemptProgressDisplay.textContent = `${count} / ${required}`;
    attemptLabelInline.textContent = String(nextAttempt);
    currentAttemptDisplay.textContent = !target ? 'Set passphrase' : (complete ? 'Complete' : `${nextAttempt} of ${required}`);

    const canType = !!target && !complete;
    enrollTypingInput.disabled = !canType;
    recordAttemptBtn.disabled = !canType;
    enrollTypingInput.placeholder = !target
      ? 'Set a passphrase first...'
      : (complete ? 'Enrollment complete' : `Type attempt ${nextAttempt} of ${required}...`);

    if (!target) {
      enrollStateMeta.textContent = 'Not started';
    } else if (complete) {
      enrollStateMeta.textContent = 'Profile saved';
    } else {
      enrollStateMeta.textContent = `Attempt ${nextAttempt} of ${required}`;
    }

    const progressPct = (count / required) * 100;
    enrollProgressFill.style.width = progressPct + '%';

    enrollTargetCharCount.textContent = target ? String(target.length) : '0';
    renderAttempts();
    renderEnrollLive();
  }

  function resetEnrollCapture() {
    enrollTracker.reset();
    renderEnrollLive();
  }

  function resetAuthCapture() {
    authTracker.reset();
    authCharCount.textContent = '0';
    authTypingProgress.style.width = '0%';
  }

  function switchMode(mode) {
    currentMode = mode;
    const isEnroll = mode === 'enroll';
    enrollMode.classList.toggle('hidden', !isEnroll);
    authMode.classList.toggle('hidden', isEnroll);
    tabEnroll.classList.toggle('active', isEnroll);
    tabAuth.classList.toggle('active', !isEnroll);
    tabEnroll.setAttribute('aria-pressed', String(isEnroll));
    tabAuth.setAttribute('aria-pressed', String(!isEnroll));

    // Prevent mixing timing state between modes.
    resetEnrollCapture();
    resetAuthCapture();

    if (isEnroll) {
      if (enrollTypingInput && !enrollTypingInput.disabled) enrollTypingInput.focus();
      else enrollPassphraseInput.focus();
    } else {
      refreshProfileUI();
      if (authTypingInput && !authTypingInput.disabled) authTypingInput.focus();
    }
  }
  // Enrollment actions
  setPassphraseBtn.addEventListener('click', () => {
    const value = enrollPassphraseInput.value;
    if (typeof value !== 'string' || value.length === 0) {
      setMessage(enrollMessage, 'Passphrase cannot be empty.', 'err');
      enrollPassphraseInput.focus();
      return;
    }
    const result = enrollment.setTargetPassphrase(value);
    if (!result.ok) {
      setMessage(enrollMessage, result.error, 'err');
      return;
    }
    // Keep existing saved profile intact until a new enrollment is fully completed.
    resetEnrollCapture();
    syncEnrollmentUI();
    setMessage(enrollMessage, `Passphrase set. Type it ${enrollment.getRequiredAttempts()} times to capture your rhythm profile.`, 'ok');
    enrollTypingInput.focus();
  });

  function handleRecordAttempt() {
    const target = enrollment.getTargetPassphrase();
    if (!target) {
      setMessage(enrollMessage, 'Set a passphrase before recording attempts.', 'err');
      return;
    }
    if (enrollment.isComplete()) {
      setMessage(enrollMessage, 'Enrollment is already complete. Restart enrollment to record a new profile.', 'warn');
      return;
    }

    const typed = enrollTracker.getValue();
    const intervals = enrollTracker.getIntervals();
    const result = enrollment.recordAttempt(typed, intervals);

    if (!result.ok) {
      setMessage(enrollMessage, result.error, 'err');
      resetEnrollCapture();
      syncEnrollmentUI();
      if (!enrollTypingInput.disabled) enrollTypingInput.focus();
      return;
    }

    resetEnrollCapture();
    if (result.complete) {
      const saved = enrollment.saveCurrentProfile();
      if (saved.ok) {
        syncEnrollmentUI();
        refreshProfileUI();
        setMessage(enrollMessage, 'Enrollment complete. Rhythm profile saved. Switch to Authenticate to test it.', 'ok');
        setSystemStatus('Profile enrolled', 'ok');
      } else {
        enrollment.resetAttempts();
        syncEnrollmentUI();
        setMessage(enrollMessage, `Enrollment could not be saved. ${saved.error} Please try again.`, 'err');
      }
    } else {
      syncEnrollmentUI();
      setMessage(enrollMessage, `Attempt ${result.attemptNumber} captured. ${result.attemptsRemaining} more to go.`, 'ok');
      enrollTypingInput.focus();
    }
  }

  recordAttemptBtn.addEventListener('click', handleRecordAttempt);
  enrollTypingInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleRecordAttempt();
    }
  });
  enrollTypingInput.addEventListener('input', () => {
    pulse(enrollKeystrokePulse);
    renderEnrollLive();
  });

  resetEnrollInputBtn.addEventListener('click', () => {
    resetEnrollCapture();
    setMessage(enrollMessage, 'Current input cleared. Enrollment progress is unchanged.', 'warn');
    if (!enrollTypingInput.disabled) enrollTypingInput.focus();
  });

  restartEnrollmentBtn.addEventListener('click', () => {
    const ok = window.confirm('Restart enrollment? This clears the current in-progress attempts but keeps any saved profile.');
    if (!ok) return;
    enrollment.resetAll();
    enrollPassphraseInput.value = '';
    resetEnrollCapture();
    syncEnrollmentUI();
    setMessage(enrollMessage, 'Enrollment restarted. Existing saved profile was not changed.', 'warn');
    enrollPassphraseInput.focus();
  });

  clearProfileBtn.addEventListener('click', () => {
    const ok = window.confirm('Delete the saved rhythm profile from this browser? This cannot be undone.');
    if (!ok) return;
    const cleared = clearProfile();
    if (cleared.ok) {
      enrollment.resetAll();
      enrollPassphraseInput.value = '';
      resetEnrollCapture();
      resetAuthCapture();
      syncEnrollmentUI();
      lastAuthComparison = null;
      renderComparisonResultViz(null);
      resetAuthFeedback();
      refreshProfileUI();
      setMessage(enrollMessage, 'Saved profile cleared. You can enroll a new passphrase.', 'warn');
      setMessage(authMessage, 'No saved profile found. Complete enrollment to enable authentication.', 'warn');
    } else {
      setMessage(enrollMessage, cleared.error || 'Could not clear saved profile.', 'err');
    }
  });

  // Auth actions
  function resetAuthFeedback() {
    fbPassphrase.textContent = '—';
    fbPassphrase.className = 'feedback-v';
    fbSimilarity.textContent = '—';
    fbSimilarity.className = 'feedback-v';
    fbThreshold.textContent = `${ACCEPTANCE_THRESHOLD}%`;
    fbTolerance.textContent = `${getTolerance()}%`;
    fbDecision.textContent = '—';
    fbDecision.className = 'feedback-v';
    fbIntervals.textContent = '—';
  }

  function renderHistory() {
    const loaded = loadHistory();
    const history = loaded.ok ? loaded.history : [];
    historyMeta.textContent = `${history.length} / 5`;
    if (history.length === 0) {
      historyList.innerHTML = '<div class="history-empty">No authentication attempts yet.</div>';
      return;
    }
    historyList.innerHTML = history.map((entry) => {
      const time = formatTimestamp(entry.timestamp);
      const score = Number(entry.similarity).toFixed(2);
      const detail = entry.passphraseMatch
        ? `tol ${entry.tolerancePercent}% · threshold ${entry.threshold}%`
        : 'passphrase mismatch';
      const badgeClass = entry.success ? 'pass' : 'fail';
      const badgeText = entry.success ? 'Unlocked' : 'Denied';
      return `
        <div class="history-item">
          <div class="history-main">
            <span class="history-time">${escapeHtml(time)}</span>
            <span class="history-detail">${escapeHtml(detail)}</span>
          </div>
          <div class="history-score">${score}%</div>
          <span class="history-badge ${badgeClass}">${badgeText}</span>
        </div>`;
    }).join('');
  }

  function recordHistoryEntry(entry) {
    saveHistoryEntry(entry);
    renderHistory();
  }

  function buildComparisonResult({ profile, typed, actualIntervals, passphraseMatch, report }) {
    const tolerancePercent = getTolerance();
    const similarity = report ? report.similarity : 0;
    const threshold = ACCEPTANCE_THRESHOLD;
    const success = passphraseMatch && similarity >= threshold;
    return {
      timestamp: new Date().toISOString(),
      passphraseMatch,
      enteredPassphraseLength: typed.length,
      enrolledPassphraseLength: profile.passphrase.length,
      similarity: Number(similarity.toFixed(4)),
      threshold,
      tolerancePercent,
      toleranceRatio: Number((tolerancePercent / 100).toFixed(2)),
      success,
      decision: success ? 'UNLOCKED' : 'ACCESS DENIED',
      intervalsCompared: report ? report.count : 0,
      lengthMatch: report ? report.lengthMatch : false,
      actualIntervals: actualIntervals.map((n) => Number(formatMsPrecise(n))),
      expectedIntervals: profile.intervals.map((n) => Number(formatMsPrecise(n))),
      details: report ? report.details.map((d) => ({
        index: d.index,
        expected: d.expected === null ? null : Number(formatMsPrecise(d.expected)),
        actual: d.actual === null ? null : Number(formatMsPrecise(d.actual)),
        score: Number(d.score.toFixed(2)),
        match: d.match,
        reason: d.reason,
      })) : [],
    };
  }

  function applyAuthResult(result) {
    lastAuthComparison = result;

    fbPassphrase.textContent = result.passphraseMatch ? 'Yes' : 'No';
    fbPassphrase.className = 'feedback-v ' + (result.passphraseMatch ? 'good' : 'bad');
    fbSimilarity.textContent = result.passphraseMatch ? `${result.similarity.toFixed(2)}%` : 'N/A';
    fbSimilarity.className = 'feedback-v ' + (!result.passphraseMatch ? 'bad' : (result.success ? 'good' : 'bad'));
    fbThreshold.textContent = `${result.threshold}%`;
    fbTolerance.textContent = `${result.tolerancePercent}%`;
    fbDecision.textContent = result.decision;
    fbDecision.className = 'feedback-v ' + (result.success ? 'good' : 'bad');
    fbIntervals.textContent = String(result.intervalsCompared);

    if (result.success) {
      setDecisionResult(true, 'UNLOCKED', `Rhythm verified. Similarity ${result.similarity.toFixed(2)}% met the ${result.threshold}% threshold.`, `${result.similarity.toFixed(1)}%`);
      setMessage(authMessage, `Access granted. Passphrase matched and rhythm similarity ${result.similarity.toFixed(2)}% passed the ${result.threshold}% threshold.`, 'ok');
      authStateMeta.textContent = 'Unlocked';
      setSystemStatus('Access granted', 'ok');
    } else {
      const sub = !result.passphraseMatch
        ? 'The passphrase did not match the enrolled profile. Rhythm scoring was not used for access.'
        : `Passphrase matched, but rhythm similarity ${result.similarity.toFixed(2)}% was below the ${result.threshold}% threshold.`;
      setDecisionResult(false, 'ACCESS DENIED', sub, result.passphraseMatch ? `${result.similarity.toFixed(1)}%` : '—');
      authStateMeta.textContent = 'Denied';
      setSystemStatus('Access denied', 'error');
      if (!result.passphraseMatch) {
        setMessage(authMessage, 'Access denied. The passphrase was incorrect.', 'err');
      } else {
        setMessage(authMessage, `Access denied. Passphrase matched, but rhythm similarity ${result.similarity.toFixed(2)}% is below ${result.threshold}%.`, 'err');
      }
    }

    authScoreMeta.textContent = result.passphraseMatch
      ? `Score ${result.similarity.toFixed(2)}% @ tolerance ${result.tolerancePercent}%`
      : 'Passphrase mismatch';

    renderComparisonResultViz(result.passphraseMatch ? result : { passphraseMatch: false });
  }

  function handleUnlock() {
    const profile = getProfile();
    if (!profile) {
      setMessage(authMessage, 'No saved profile found. Complete enrollment to enable authentication.', 'warn');
      setDecisionNeutral('Waiting for enrollment', 'Enroll a profile, then type your passphrase to verify your rhythm.', '—');
      return;
    }

    const typed = authTracker.getValue();
    if (typeof typed !== 'string' || typed.length === 0) {
      setMessage(authMessage, 'Type the enrolled passphrase before attempting to unlock.', 'err');
      return;
    }

    // Compare passphrase first; never grant access on passphrase alone.
    if (typed !== profile.passphrase) {
      const result = buildComparisonResult({
        profile,
        typed,
        actualIntervals: authTracker.getIntervals(),
        passphraseMatch: false,
        report: null,
      });
      applyAuthResult(result);
      recordHistoryEntry({
        timestamp: result.timestamp,
        similarity: 0,
        success: false,
        passphraseMatch: false,
        tolerancePercent: result.tolerancePercent,
        threshold: result.threshold,
      });
      resetAuthCapture();
      return;
    }

    const actualIntervals = authTracker.getIntervals();
    const expectedIntervals = Array.isArray(profile.intervals) ? profile.intervals : [];
    const expectedCount = profile.passphrase.length - 1;

    if (actualIntervals.length === 0 || actualIntervals.length !== expectedCount) {
      // Treat as an invalid/incomplete attempt (do not score a corrupt capture).
      setDecisionResult(false, 'ACCESS DENIED', 'Passphrase matched, but timing capture was incomplete. Reset and type the passphrase naturally.', '—');
      setMessage(authMessage, 'Timing data was incomplete. Please reset and type the passphrase naturally (no paste).', 'err');
      fbPassphrase.textContent = 'Yes';
      fbPassphrase.className = 'feedback-v good';
      fbSimilarity.textContent = 'N/A';
      fbSimilarity.className = 'feedback-v bad';
      fbThreshold.textContent = `${ACCEPTANCE_THRESHOLD}%`;
      fbTolerance.textContent = `${getTolerance()}%`;
      fbDecision.textContent = 'ACCESS DENIED';
      fbDecision.className = 'feedback-v bad';
      fbIntervals.textContent = String(actualIntervals.length);
      authScoreMeta.textContent = 'Invalid timing capture';
      authStateMeta.textContent = 'Denied';
      setSystemStatus('Timing capture incomplete', 'error');
      renderVizEmpty(comparisonViz, 'Incomplete timing capture', 'The passphrase matched, but interval data was incomplete. Reset and type naturally.');
      comparisonMeta.textContent = 'Incomplete timing capture';
      vizOverallSimilarity.textContent = '—';
      vizOverallSimilarity.className = 'viz-summary-v';
      vizMatchedCount.textContent = '—';
      vizMismatchCount.textContent = '—';
      resetAuthCapture();
      return;
    }

    const report = scoreRhythm(actualIntervals, expectedIntervals, { tolerance: getToleranceRatio() });
    const result = buildComparisonResult({
      profile,
      typed,
      actualIntervals,
      passphraseMatch: true,
      report,
    });

    applyAuthResult(result);
    recordHistoryEntry({
      timestamp: result.timestamp,
      similarity: result.similarity,
      success: result.success,
      passphraseMatch: true,
      tolerancePercent: result.tolerancePercent,
      threshold: result.threshold,
    });
    resetAuthCapture();
  }

  unlockBtn.addEventListener('click', handleUnlock);
  authTypingInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleUnlock();
    }
  });
  authTypingInput.addEventListener('input', () => {
    pulse(authKeystrokePulse);
    renderAuthLive();
    // Live preview: show actual intervals (and expected overlay when profile exists)
    const profile = getProfile();
    const actualIntervals = authTracker.getIntervals();
    if (profile && Array.isArray(profile.intervals) && actualIntervals.length > 0) {
      renderLiveViz(comparisonViz, {
        actualIntervals,
        expectedIntervals: profile.intervals,
        emptyTitle: 'No timing captured yet',
        emptyText: 'Start typing to see live cadence comparison.',
        showExpected: true
      });
      comparisonMeta.textContent = 'Live preview';
      vizOverallSimilarity.textContent = '—';
      vizOverallSimilarity.className = 'viz-summary-v';
      vizMatchedCount.textContent = '—';
      vizMismatchCount.textContent = '—';
    } else if (actualIntervals.length > 0) {
      renderLiveViz(comparisonViz, {
        actualIntervals,
        expectedIntervals: null,
        emptyTitle: 'No timing captured yet',
        emptyText: 'Start typing to see live cadence intervals.',
        showExpected: false
      });
      comparisonMeta.textContent = 'Live capture';
    } else if (!lastAuthComparison) {
      renderComparisonResultViz(null);
    }
  });

  resetAuthInputBtn.addEventListener('click', () => {
    resetAuthCapture();
    if (lastAuthComparison) {
      renderComparisonResultViz(lastAuthComparison.passphraseMatch ? lastAuthComparison : { passphraseMatch: false });
    } else {
      renderComparisonResultViz(null);
    }
    setMessage(authMessage, 'Authentication input cleared.', 'warn');
    if (!authTypingInput.disabled) authTypingInput.focus();
  });

  toleranceSlider.addEventListener('input', () => {
    updateToleranceUI();
    // If we have a previous passphrase-matched comparison, recalculate display using real scorer.
    if (lastAuthComparison && lastAuthComparison.passphraseMatch && Array.isArray(lastAuthComparison.actualIntervals) && lastAuthComparison.actualIntervals.length > 0) {
      const profile = getProfile();
      if (profile && Array.isArray(profile.intervals)) {
        const report = scoreRhythm(lastAuthComparison.actualIntervals, profile.intervals, { tolerance: getToleranceRatio() });
        const updated = buildComparisonResult({
          profile,
          typed: profile.passphrase,
          actualIntervals: lastAuthComparison.actualIntervals,
          passphraseMatch: true,
          report,
        });
        applyAuthResult(updated);
      }
    }
  });

  clearHistoryBtn.addEventListener('click', () => {
    const ok = window.confirm('Clear authentication history from this browser?');
    if (!ok) return;
    const cleared = clearHistory();
    renderHistory();
    if (cleared.ok) {
      setMessage(authMessage, 'Authentication history cleared.', 'warn');
    } else {
      setMessage(authMessage, cleared.error || 'Could not clear history.', 'err');
    }
  });

  // Tabs
  tabEnroll.addEventListener('click', () => switchMode('enroll'));
  tabAuth.addEventListener('click', () => switchMode('auth'));

  // Keyboard shortcuts: Alt+1/2 to switch modes (non-intrusive)
  document.addEventListener('keydown', (e) => {
    if (isTypingContext(e.target)) return;
    if (e.altKey && e.key === '1') { e.preventDefault(); switchMode('enroll'); }
    if (e.altKey && e.key === '2') { e.preventDefault(); switchMode('auth'); }
  });

  // Init
  enrollTracker.attach();
  authTracker.attach();
  thresholdDisplay.textContent = String(ACCEPTANCE_THRESHOLD);
  fbThreshold.textContent = `${ACCEPTANCE_THRESHOLD}%`;
  updateToleranceUI();
  syncEnrollmentUI();
  refreshProfileUI();
  resetAuthFeedback();
  renderHistory();
  renderComparisonResultViz(null);
  renderEnrollLive();
  renderAuthLive();

  const existing = getProfile();
  if (existing) {
    setMessage(enrollMessage, 'A saved profile exists. You can authenticate, or restart enrollment to create a new one.', 'ok');
    switchMode('auth');
  } else {
    setMessage(authMessage, 'No saved profile found. Complete enrollment to enable authentication.', 'warn');
    switchMode('enroll');
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
