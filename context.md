# CadenceLock (Lite) - Context

## Project objective
Build a browser-only keystroke dynamics (typing rhythm) authenticator. The user enrolls by typing a passphrase multiple times; the app stores a rhythm profile (inter-key intervals) and later compares new typing against it with a deterministic similarity score. Hackathon scope: fast, working, explainable.

## Current phase (completed)
**Phase 3: Premium UI + Visualization** - completed.
**Documentation update:** Professional README redesign - completed.

Phase 1 and Phase 2 remain intact and were reused.

Delivered in Phase 3:
- Replaced the Phase 1 test harness with a two-mode UI: **Enrollment** and **Authentication**.
- Full enrollment workflow: set passphrase, 3 matching attempts (1/3, 2/3, 3/3), per-attempt validation, profile save on completion.
- Full authentication workflow: load saved profile, passphrase check first, rhythm scoring second, UNLOCKED/ACCESS DENIED decision.
- Configurable tolerance slider (5-100%, default 30%) applied to scoring; fixed acceptance threshold (70%).
- Attempt feedback panel (passphrase correctness, similarity, threshold, tolerance, decision).
- Phase-3-ready comparison result object/JSON (expected/actual per interval, per-interval score, match/mismatch, overall similarity).
- Optional recent-attempt history (last 5) persisted in LocalStorage.
- Mode switching resets transient timing state to prevent enrollment/auth mixing.
- Premium dark biometric dashboard UI: dark charcoal/navy surfaces, cyan/blue accents, controlled glow, responsive layout, reduced-motion support.
- Cadence visualization rendering expected vs actual intervals from real scoring details (`lastAuthComparison.details`), with per-interval ms values, per-interval scores, match/close/miss states, and animated bars.
- Live typing feedback (character counts, progress bars, keystroke pulse, live interval bars).
- Profile information panel, attempt-history presentation, and confirmations for destructive actions.
- Professional GitHub README redesign (hero, feature grid, 3 Mermaid workflow diagrams, architecture diagram, scoring explanation, technology badges, feature table, visual gallery placeholders, honest limitations, project structure).

## Project structure
```text
CadenceLock (Lite) — Keystroke Rhythm Authenticator/
├── index.html
├── context.md
├── README.md
├── LICENSE
├── .gitattributes
├── css/
│   └── style.css
├── js/
│   ├── app.js            # Phase 3 UI/workflow wiring (enroll + auth + visualization)
│   ├── timing.js         # Keystroke timing capture + sync
│   ├── enrollment.js     # Enrollment attempts + profile averaging
│   ├── authentication.js # Similarity scoring
│   └── storage.js        # LocalStorage save/load/clear (profile + history)
└── assets/
    └── readme/           # README screenshot/image placeholders (files pending)
```

## Tech stack
- HTML5
- CSS3 (minimal functional styling)
- Vanilla JavaScript (ES6 modules)
- Browser `localStorage`
- `performance.now()` for timing

No frameworks, no backend, no external libs.

## Implemented modules / functions

### `js/timing.js` (Phase 1, reused)
`createTimingTracker(inputEl)` returns:
- `attach()` / `detach()` - bind/unbind listeners.
- `reset()` - clears input value and all timing state (including pending keydown timestamp).
- `getTimestamps()` - copy of captured `performance.now()` timestamps (one per character in input).
- `getIntervals()` - inter-key intervals (ms) between consecutive timestamps; returns `[]` for <2 timestamps; guards non-finite/negative deltas.
- `getValue()` / `getCharCount()` - current input state.
- `setLastValueFromInput()` - sync helper.

Event handling:
- `keydown`: records pending timestamp only for printable single-char keys (`key.length === 1`), ignores `event.repeat` and Ctrl/Alt/Meta combos (Shift alone not recorded).
- `beforeinput`: blocks `insertFromPaste`, `insertFromDrop`, `insertReplacementText`, `insertFromYank`, and multi-char `insertText`.
- `paste` / `drop`: prevented as second guard.
- `input`: reconciles timestamps to actual input value using common-prefix/common-suffix diff (handles typing, backspace/delete, caret insertions, selection replacements). Multi-char insertion slips -> timing reset (no guessing). Final safety check forces timestamp length to match value.

### `js/enrollment.js` (Phase 1, reused)
`createEnrollmentManager()` returns:
- `setTargetPassphrase(passphrase)` - sets target (min 2 chars), resets attempts.
- `recordAttempt(typedText, intervals)` - validates non-empty, exact passphrase match, valid interval array, expected interval count (`passphrase.length - 1`), consistency with prior attempts. Rejects invalid attempts without corrupting previous ones.
- `getAttempts()` / `getAttemptCount()` / `getRequiredAttempts()` (3) / `isComplete()`.
- `computeAverageIntervals()` - mean per interval position across recorded attempts.
- `buildProfile()` - builds profile object (version, passphrase, averaged intervals, sampleCount, charCount, createdAt, algorithm metadata).
- `saveCurrentProfile()` / `loadSavedProfile()` / `clearSavedProfile()`.
- `resetAttempts()` / `resetAll()`.

### `js/authentication.js` (Phase 1, reused)
- `scoreInterval(actual, expected, tolerance)` - per-interval score: `Math.max(0, 1 - Math.abs(actual - expected) / (expected * tolerance)) * 100`. Handles invalid numbers/tolerance and `expected === 0`.
- `scoreRhythm(actualIntervals, expectedIntervals, options)` - averages interval scores; returns `similarity`, `tolerance`, `count`, `matchedCount`, `mismatchedCount`, `lengthMatch`, `error`, and per-interval `details` (`index`, actual, expected, score, match, reason). Handles empty/invalid arrays and length mismatch (missing positions scored as 0).
- `getDefaultTolerance()` returns `0.35`.

### `js/storage.js` (Phase 1 + Phase 2 history)
Profile:
- `saveProfile(profile)` - validates shape then writes JSON to `localStorage`.
- `loadProfile()` - safe read/parse; malformed/corrupted data ignored safely (`profile: null`, error message, no throw).
- `clearProfile()` - removes profile key.
- `getStorageKey()` - returns `cadenceLockProfile`.

History (Phase 2):
- `loadHistory()` - returns `{ok, history}` (max 5, invalid entries filtered).
- `saveHistoryEntry(entry)` - prepends entry, trims to 5, persists.
- `clearHistory()` - removes history key.
- `getHistoryKey()` - returns `cadenceLockHistory`.

### `js/app.js` (Phase 3 UI wiring)
Responsibilities:
- Wires two separate `createTimingTracker` instances (enrollment input, auth input) to prevent state mixing.
- Mode switching (Enrollment/Authentication tabs): resets transient timing state on switch; focuses relevant input.
- Enrollment workflow UI: passphrase setup, attempt progress (1/3 etc.), record attempt (button or Enter), validation/error messaging, reset input, restart enrollment (keeps saved profile), clear saved profile.
- Authentication workflow UI: profile gate (no profile => disabled/message), tolerance slider, unlock (button or Enter), decision banner + feedback panel.
- Scoring/tolerance: slider 5-100% (default 30%) -> tolerance ratio passed to `scoreRhythm`; fixed acceptance threshold `70%`; recalculates displayed score for last passphrase-matched comparison when slider changes.
- Builds/stores a Phase-3-ready comparison result object.
- Renders cadence visualization from real scoring details (`buildComparisonResult` / `lastAuthComparison`): expected vs actual bars, ms values, per-interval scores, match/close/miss tags, animated widths, summary metrics.
- Renders live typing interval bars, character counts, progress bars, and keystroke pulse feedback.
- Renders/saves recent auth history (last 5) with timestamp/similarity/pass/fail.
- Uses confirmations for destructive actions (clear profile, clear history, restart enrollment).

## Enrollment workflow (Phase 2)
1. User enters a custom passphrase and clicks **Set passphrase** (empty rejected). Setting a target resets in-memory attempt state only; **existing saved profile is not overwritten**.
2. User types the same passphrase for Attempt 1/2/3 in the enrollment input (paste/drop blocked, timing captured).
3. On **Record attempt** (or Enter): validates typed text exactly matches target and interval count is `passphrase.length - 1`; invalid/incomplete attempts are rejected, input/timing reset, previous successful attempts preserved.
4. After 3 valid attempts: averages intervals, builds profile, saves to LocalStorage. Only on successful completion is the saved profile replaced.
5. UI shows confirmation and authentication mode becomes usable. "Restart enrollment" clears in-memory enrollment only; "Clear saved profile" explicitly removes stored profile.

## Authentication workflow (Phase 2)
1. App loads saved profile from LocalStorage. If none exists, auth input/unlock are disabled and user is prompted to enroll.
2. User types passphrase in auth input (timing captured). On **Unlock** (or Enter):
   - Empty input -> error.
   - Passphrase mismatch -> **ACCESS DENIED** immediately (no rhythm-based unlock). Feedback/history recorded.
   - Passphrase matches but timing capture incomplete/invalid -> denied with clear "timing incomplete" message (no access granted).
   - Passphrase matches and timing valid -> `scoreRhythm(actual, expected, { tolerance })` computes similarity.
3. Decision: **UNLOCKED** only if passphrase correct AND similarity >= 70%. Otherwise **ACCESS DENIED**.
4. Result shown in decision banner + feedback panel + comparison JSON; attempt appended to history (last 5).

## Scoring & tolerance behavior
- Per-interval formula (unchanged): `max(0, 1 - abs(actual - expected) / (expected * tolerance)) * 100`.
- Final similarity = average of interval scores.
- **Tolerance slider** controls per-interval allowed deviation: min 5%, max 100%, default 30%. Displayed value updates on change.
- **Acceptance threshold** is fixed at 70% (similarity must meet/exceed this to unlock when passphrase is correct).
- Slider change recalculates the displayed score for the last passphrase-matched comparison (using stored actual intervals + saved profile) so the user sees tolerance impact.

## LocalStorage structure

### Profile key: `cadenceLockProfile`
```json
{
  "version": 1,
  "passphrase": "example",
  "intervals": [120.5, 98.2],
  "sampleCount": 3,
  "charCount": 7,
  "createdAt": "2026-...",
  "algorithm": { "name": "mean-interval-v1", "toleranceDefault": 0.35, "unit": "ms" }
}
```

### History key: `cadenceLockHistory` (max 5 entries)
```json
[
  {
    "timestamp": "2026-...",
    "similarity": 82.14,
    "success": true,
    "passphraseMatch": true,
    "tolerancePercent": 30,
    "threshold": 70
  }
]
```

## Tests performed (Phase 1 + Phase 2 + Phase 3)

### README redesign checks - performed
- Inspected `context.md`, `index.html`, `css/style.css`, `js/app.js`, `js/timing.js`, `js/enrollment.js`, `js/authentication.js`, and `js/storage.js` before writing README.
- README rewritten with GitHub-compatible HTML/Markdown, Mermaid diagrams, badges, architecture diagram, scoring explanation, feature tables, visual gallery placeholders, and honest limitations.
- Internal image paths verified against `assets/readme/`; all referenced screenshot/hero images are explicitly marked as placeholders because files are not present.
- Mermaid diagram source checked manually; node labels were simplified to avoid parser-hostile punctuation/keywords.



### Automated/node sanity checks (logic) - performed
- `node --check` passed for `js/timing.js`, `js/storage.js`, `js/authentication.js`, `js/enrollment.js`, `js/app.js`.
- ES module import check passed for timing/storage/authentication/enrollment in Node.
- `app.js` import in Node fails only because `document` is not defined (expected for browser-only UI module).
- Scoring sanity: identical arrays => 100; length mismatch handled (`lengthMatch false`); empty/invalid inputs safe; zero-expected interval cases handled.
- Enrollment sanity: 3 valid attempts accepted; mismatched passphrase rejected; profile built with averaged intervals (`[105,115,115,125]` for test case).
- Phase 2 flow sanity (logic-level via module calls): 3-attempt enrollment builds profile; "same rhythm" scores high (~99% @30% tolerance), "very different rhythm" scores low (~0% @30% tolerance) against 70% threshold.

### Manual/UI test checklist - NOT executed in this CLI environment (run in browser)
1. Successful enrollment with 3 matching attempts -> profile saved, confirmation shown.
2. Incorrect passphrase during enrollment -> clear error, attempt not counted.
3. Incomplete/invalid timing attempt -> rejected, no corruption.
4. Successful authentication with similar rhythm -> UNLOCKED.
5. Correct passphrase with significantly different timing -> ACCESS DENIED.
6. Incorrect authentication passphrase -> immediate ACCESS DENIED.
7. Missing LocalStorage profile -> auth disabled + message.
8. Change tolerance slider -> displayed value updates; score recalculates for last matched comparison.
9. Reset/switch modes -> inputs/timing cleared; no mixed state.
10. Existing profile remains intact if new enrollment fails/restarted before completion.
11. History records last 5 attempts and persists/clears correctly.

*Note:* Browser interaction (real key events, LocalStorage, focus, Enter key) was not executed here; logic/syntax checks passed.

## Known limitations / issues
- No automated browser/E2E tests; manual browser sanity check still required.
- Multi-character insertion is intentionally blocked/reset (cannot reconstruct per-char timing honestly).
- Tolerance recalculation on slider only applies to the last passphrase-matched comparison (mismatch attempts have no rhythm score).
- Incomplete timing on a passphrase-matched auth attempt is denied but not added to history (treated as invalid capture, not a scored auth attempt).
- Enrollment "save failed after 3 attempts" path resets in-memory attempts and asks user to retry (safe; does not overwrite existing saved profile).
- `app.js` is browser-only (`document`).
- README visual gallery images are placeholders only; no screenshots/hero image files are present yet.
- No confirmed deployment URL is documented; README uses a demo link placeholder.
- Contributor names are not confirmed in repository context; README uses a placeholder.

## Documentation / assets still pending
- Capture and add `assets/readme/hero.png`.
- Capture and add `assets/readme/dashboard.png`.
- Capture and add `assets/readme/enrollment.png`.
- Capture and add `assets/readme/unlocked.png`.
- Capture and add `assets/readme/access-denied.png`.
- Capture and add `assets/readme/cadence-comparison.png`.
- Replace README demo link placeholder with the real deployment URL if/when deployed.
- Add confirmed contributor names/credits if available.

## Features not yet implemented (future)
- Optional threshold control UI (currently fixed at 70% by design).
- Optional named/multiple profiles.
- Server-side verification and encrypted/database-backed profile storage (documented as future scope, not implemented).
- More robust stats (mean/stddev visual), advanced anomaly detection, and deeper accessibility audit.

## Next development phase (Phase 4 suggestion)
**Phase 4: Demo Assets + Verification**
1. Capture the six README image assets listed above from the running app.
2. Replace placeholders in `README.md` and add a real demo URL if deployed.
3. Run the full manual browser checklist and update `context.md` with actual browser results.
4. Optional: add a passphrase visibility toggle and confirm passphrase hint behavior for demos.
5. Keep timing/enrollment/auth/storage logic unchanged unless a real bug is found.

## Instructions for the next AI coding session
- Read this `context.md` first.
- Do not rebuild from scratch; reuse `timing.js`, `enrollment.js`, `authentication.js`, `storage.js`.
- Preserve the no-framework, no-backend constraint.
- Keep the app runnable by opening `index.html` (ES modules).
- The comparison result object in `js/app.js` (`buildComparisonResult` / `lastAuthComparison`) is the visualization source of truth.
- README is now product-facing; do not add fake screenshots or claim deployment/testing that has not happened.
- If you change behavior, update `context.md` (tests, limitations, next steps) before finishing.
- Prefer small, testable UI additions over refactors.
