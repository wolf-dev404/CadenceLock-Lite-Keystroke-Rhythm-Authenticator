# CadenceLock (Lite) - Context

## Project objective
Build a browser-only keystroke dynamics (typing rhythm) authenticator. The user enrolls by typing a passphrase multiple times; the app stores a rhythm profile (inter-key intervals) and later compares new typing against it with a deterministic similarity score. Hackathon scope: fast, working, explainable.

## Current phase
**Phase 5: Demo Assets + Browser Verification** - browser workflows verified; README visual assets captured/generated and wired.
**Phase 4: Cinematic Landing + Console Redesign** - implemented and browser-verified.
**Phase 3: Premium UI + Visualization** - completed.
**Documentation update:** Professional README redesign, premium visual enhancement, and real-asset gallery replacement - completed.

Phase 1, Phase 2, and Phase 3 logic remain intact and were reused; only runtime loading compatibility and an undefined-variable reset bug were fixed.

Delivered in Phase 4:
- Converted `index.html` into the primary cinematic landing page and moved the working app to `app.html`.
- Landing page includes hero, How It Works, Science of Rhythm, feature map, honest demo slots, final CTA, and footer.
- New visual identity uses black/near-black, electric blue, yellow, red, white, and neutral grey only.
- Added native visual effects: Canvas biometric signal, CSS liquid motion, scan lines, scroll progress, cursor light, section reveals, magnetic CTA micro-interaction, and illustrative waveform mode controls.
- `js/landing.js` contains landing-only effects and never registers key listeners that could interfere with typing capture.
- Redesigned `css/style.css` into a sharp black/yellow/blue/red verification console with angular panels, strong typography, warning stripes, and clear success/failure states.
- Added `js/app-shell.js` for app-only scroll progress, pointer light, and panel reveals; it does not alter auth logic.
- Preserved every ID/selector required by `js/app.js` in `app.html` and verified all 75 required IDs are present.
- Added original SVG assets (`assets/images/hero-poster.svg`, `assets/graphics/cadence-signal.svg`, `assets/graphics/keystroke-strike.svg`) and organized media directories.
- Kept all screenshots/GIFs as clearly marked placeholders; no fabricated captures or videos were added.
- Updated README badge colors, architecture diagram, installation path, project structure, and module table for the new landing/app split.

Delivered in Phase 5:
- Diagnosed the critical `SET PASSPHRASE` regression with real browser console/network capture.
- Fixed `ReferenceError: pendingChar is not defined` in `createTimingTracker().reset()` by removing the stale assignment; timing state now resets without aborting enrollment UI updates.
- Fixed `file://` runtime failure where Chromium/Edge blocked `type="module"` scripts with CORS errors, which prevented `js/app.js` from loading and registering listeners.
- Converted local logic files to ordered classic scripts publishing a shared `window.CadenceLock` namespace; no frameworks, bundles, or external dependencies were added.
- Kept `index.html` as the landing page and `app.html` as the working console; both now run directly from `file://` or a static server.
- Verified enrollment, persistence, authentication, tolerance, history, reset/clear actions, CTA navigation, and zero runtime errors in a real headless browser over both `file://` and HTTP.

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
- Professional GitHub README redesign (hero, feature grid, 4 Mermaid diagrams, architecture diagram, scoring explanation, technology badges, feature cards, visual gallery placeholders, honest limitations, project structure).
- Premium README visual enhancement: dark biometric hero console, coordinated cyan/blue/violet/green/red badge system, colored section separators, product-style feature cards, color-coded Mermaid nodes, pending screenshot/animation placeholders, and no broken local image embeds.

## Project structure
```text
CadenceLock (Lite) — Keystroke Rhythm Authenticator/
├── index.html             # Cinematic landing page
├── app.html               # Working enrollment + authentication console
├── context.md
├── README.md
├── LICENSE
├── .gitattributes
├── css/
│   ├── landing.css        # Landing visual system
│   └── style.css          # App console visual system
├── js/
│   ├── app.js             # Phase 3 UI/workflow wiring (enroll + auth + visualization)
│   ├── app-shell.js       # App-only decorative scroll/pointer effects
│   ├── landing.js         # Landing-only Canvas/SVG/CSS effects
│   ├── timing.js          # Keystroke timing capture + sync
│   ├── enrollment.js      # Enrollment attempts + profile averaging
│   ├── authentication.js  # Similarity scoring
│   └── storage.js         # LocalStorage save/load/clear (profile + history)
└── assets/
    ├── graphics/          # Original SVG signal graphics
    ├── images/            # Original SVG poster/image assets
    ├── videos/            # Pending real recordings
    └── readme/            # README screenshot/GIF placeholders (files pending)
```

## Tech stack
- HTML5
- CSS3
- Vanilla JavaScript (ES6+, ordered classic scripts with a `window.CadenceLock` namespace)
- Native SVG and Canvas API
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

## Tests performed (Phase 1 + Phase 2 + Phase 3 + Phase 4 + Phase 5)

### Phase 5 real browser verification - performed
- Used headless Edge with Chrome DevTools Protocol; captured console, network, exception, and dialog events.
- Reproduced the original failure exactly: over `file://`, `js/app.js` was blocked by CORS because it was an ES module; over HTTP, `createTimingTracker().reset()` threw `ReferenceError: pendingChar is not defined` during init and on `SET PASSPHRASE`, aborting the UI update.
- After the fixes, ran 44 workflow checks over HTTP and 44 over `file://`; all 88 passed with zero runtime/console/network error events.
- Real pointer clicks and real keyboard events were used: hero CTA navigation, passphrase entry, 3 enrollment attempts, similar-rhythm authentication, wrong-passphrase authentication, wrong-rhythm authentication, slider change, reset input, clear history, and clear profile.
- Verified profile saved after 3 attempts with `sampleCount: 3` and intervals matching `passphrase.length - 1`.
- Verified profile and auth gate persist after reload; saved profile switches the app to Authentication mode.
- Verified similar rhythm unlocks at 30% tolerance (89.49% similarity in the captured run) and is written to history.
- Verified wrong passphrase is immediately denied with `fbPassphrase = No` and `fbSimilarity = N/A`; rhythm scoring is not used.
- Verified correct passphrase with a much slower rhythm is denied with passphrase marked `Yes` and similarity `0.00%`.
- Verified tolerance slider updates displays from 30% to 60% and recalculates the last passphrase-matched comparison.
- Verified destructive confirmations fired and completed: clear history left `0 / 5`, clear profile removed LocalStorage data and disabled enrollment typing.
- Verified landing page Canvas element is sized, hero CTA click reaches the target element, and navigation lands on `app.html` with the app initialized.
- Verified `SET PASSPHRASE` click reaches the target element and updates `targetPassphraseDisplay`, enables `enrollTypingInput`, and enables `recordAttemptBtn`.

### Phase 4 UI redesign checks - performed
- Audited original app markup from git history before replacing `index.html`.
- Verified all 75 IDs referenced by `js/app.js` exist in `app.html`; zero missing IDs.
- Verified no duplicate IDs in `index.html` or `app.html`.
- Verified all local `href`/`src` paths and hash targets in `index.html` and `app.html` resolve; zero broken local links/media paths.
- `node --check` passed for `js/timing.js`, `js/storage.js`, `js/authentication.js`, `js/enrollment.js`, `js/app.js`, `js/landing.js`, and `js/app-shell.js`.
- CSS brace balance passed for `css/landing.css` (252/252) and `css/style.css` (296/296).
- Checked source for React/Vue/Angular/Svelte/Three.js/GSAP/jQuery/Bootstrap/Tailwind/Framer/npm/CDN dependency references; none found.
- Checked landing/app/CSS/JS source for purple, pink, and green palette references; none found.
- `git diff --check` passed with only expected LF-to-CRLF normalization warnings.
- Browser interaction, responsive rendering, reduced-motion behavior, and Canvas/SVG animation were not executed in this CLI environment; workflow interaction was later verified in Phase 5, while visual motion, responsive rendering, and reduced-motion remain unverified.

### README redesign checks - performed
- Inspected `context.md`, `index.html`, `css/style.css`, `js/app.js`, `js/timing.js`, `js/enrollment.js`, `js/authentication.js`, and `js/storage.js` before writing README.
- README rewritten with GitHub-compatible HTML/Markdown, Mermaid diagrams, badges, architecture diagram, scoring explanation, feature cards, visual gallery placeholders, and honest limitations.
- Premium visual enhancement applied without changing application logic: hero console graphic, coordinated accent badges, section separators, feature cards, colored Mermaid node classes, and pending screenshot/GIF placeholders.
- Internal image embeds checked; no broken local `assets/readme/*.png` or `assets/readme/*.gif` image embeds remain. Pending assets are listed as text/badge placeholders only.
- All shields.io badge URLs verified with HTTP 200 responses.
- Unsupported `<style>`, `<script>`, `style=`, and `javascript:` usage checked and not present in README.
- Four Mermaid blocks verified by source inspection; all use `flowchart TD` with `classDef` styling. Existing workflow logic was preserved while labels were simplified to avoid parser-hostile punctuation/keywords.



### Automated/node sanity checks (logic) - performed
- `node --check` passed for `js/timing.js`, `js/storage.js`, `js/authentication.js`, `js/enrollment.js`, `js/app.js`.
- Logic is now exposed through the browser `window.CadenceLock` namespace; browser verification confirmed all required helpers are available before `app.js` initializes.
- `app.js` is browser-only (`document`) and is not expected to run in Node.
- Scoring sanity: identical arrays => 100; length mismatch handled (`lengthMatch false`); empty/invalid inputs safe; zero-expected interval cases handled.
- Enrollment sanity: 3 valid attempts accepted; mismatched passphrase rejected; profile built with averaged intervals (`[105,115,115,125]` for test case).
- Phase 2 flow sanity (logic-level via module calls): 3-attempt enrollment builds profile; "same rhythm" scores high (~99% @30% tolerance), "very different rhythm" scores low (~0% @30% tolerance) against 70% threshold.

### Manual/UI test checklist - executed in browser (Phase 5)
1. Successful enrollment with 3 matching attempts -> profile saved, confirmation shown. **PASS**
2. Incorrect passphrase during enrollment -> clear error, attempt not counted. **Not re-run in Phase 5 browser pass** (logic-level validation previously passed).
3. Incomplete/invalid timing attempt -> rejected, no corruption. **Not re-run in Phase 5 browser pass** (logic-level validation previously passed).
4. Successful authentication with similar rhythm -> UNLOCKED. **PASS**
5. Correct passphrase with significantly different timing -> ACCESS DENIED. **PASS**
6. Incorrect authentication passphrase -> immediate ACCESS DENIED. **PASS**
7. Missing LocalStorage profile -> auth disabled + message. **PASS**
8. Change tolerance slider -> displayed value updates; score recalculates for last matched comparison. **PASS**
9. Reset input / switch modes -> inputs/timing cleared; no mixed state. **PASS** for reset input and tab switching; Enter-key submission not exercised in the final CDP pass.
10. Existing profile remains intact if new enrollment fails/restarted before completion. **Not re-run in Phase 5 browser pass** (logic-level validation previously passed).
11. History records attempts and persists/clears correctly. **PASS** for 3 recorded attempts and clear-history confirmation; 5-entry trim not exercised in the final CDP pass.

*Note:* Real pointer clicks and real keyboard events were executed through CDP over both `file://` and HTTP. Visual motion, responsive/mobile layout, reduced-motion behavior, and Enter-key submission were not covered by the final automated browser pass.

## Known limitations / issues
- No committed automated browser/E2E test suite; Phase 5 verification used temporary CDP scripts outside the repository.
- Workflow interaction is browser-verified over `file://` and HTTP; Canvas motion, pointer light, scroll reveals, responsive/mobile layout, and reduced-motion behavior still need a live visual browser check.
- Multi-character insertion is intentionally blocked/reset (cannot reconstruct per-char timing honestly).
- Tolerance recalculation on slider only applies to the last passphrase-matched comparison (mismatch attempts have no rhythm score).
- Incomplete timing on a passphrase-matched auth attempt is denied but not added to history (treated as invalid capture, not a scored auth attempt).
- Enrollment "save failed after 3 attempts" path resets in-memory attempts and asks user to retry (safe; does not overwrite existing saved profile).
- `app.js` is browser-only (`document`).
- README now uses real local assets: 3 generated artwork images, 5 real app screenshots, and 1 generated signal-loop GIF.
- No real screen-recording GIFs are embedded (the included GIF is an original generated signal animation, labeled as such). Real interaction recordings are still pending.
- Mermaid diagrams were source-checked only in this CLI; GitHub live Mermaid rendering was not executed here.
- No confirmed deployment URL is documented; README uses a demo link placeholder.
- Contributor names are not confirmed in repository context; README uses a placeholder.

## Documentation / assets status
Completed (real/generated, local files):
- `assets/readme/hero.png` — original AI-style generated artwork (Pillow), CadenceLock visual identity.
- `assets/readme/biometric-science.png` — original generated keystroke-dynamics artwork.
- `assets/readme/architecture-visual.png` — original generated local-verification pipeline artwork.
- `assets/readme/biometric-loop.gif` — original generated animated signal loop (not a screen recording).
- `assets/readme/dashboard.png` — real screenshot of the running app (enrollment dashboard, clean state).
- `assets/readme/enrollment.png` — real screenshot of enrollment in progress (passphrase set, attempts captured).
- `assets/readme/unlocked.png` — real screenshot of successful UNLOCKED authentication.
- `assets/readme/access-denied.png` — real screenshot of ACCESS DENIED (correct passphrase, mismatched rhythm).
- `assets/readme/cadence-comparison.png` — real screenshot of expected vs actual cadence comparison.

Still pending:
- Record real screen-capture GIFs from actual app interaction (optional): `dashboard.gif`, `enrollment.gif`, `authentication.gif`.
- Replace README demo link placeholder with a real deployment URL if/when deployed.
- Add confirmed contributor names/credits if available.
- Live visual/manual browser check for Canvas motion, pointer light, scroll reveals, reduced-motion, mobile overflow, Enter-key submission.

## Features not yet implemented (future)
- Optional threshold control UI (currently fixed at 70% by design).
- Optional named/multiple profiles.
- Server-side verification and encrypted/database-backed profile storage (documented as future scope, not implemented).
- More robust stats (mean/stddev visual), advanced anomaly detection, and deeper accessibility audit.

## Hackathon README compliance (final check)
- **Requirement 1 — Screenshots/screen recording in README:** **COMPLETE (screenshots).** Real browser screenshots captured from the running `app.html` via Playwright + Edge and embedded in README: `assets/readme/dashboard.png`, `enrollment.png`, `unlocked.png`, `access-denied.png`, `cadence-comparison.png`. Also embedded: original generated artwork (`hero.png`, `biometric-science.png`, `architecture-visual.png`) and original animated signal loop (`biometric-loop.gif`, labeled not a screen recording). No fake UI mockups used as functionality evidence.
- **Requirement 2 — Question 01 answered with actual code refs:** **COMPLETE.** README section `## HACKATHON SUBMISSION Q&A` / `Question 01` explains 5 letters + Backspace x2 + Shift+capital flow and references actual functions in `js/timing.js`: `IS_PRINTABLE_KEY`, `createTimingTracker()`, `handleKeyDown()`, `handleBeforeInput()`, `handleInput()`, `reset()`, `getTimestamps()`, `getIntervals()` (verified against current source).
- **Requirement 3 — Question 02 answered with actual code refs + exact math:** **COMPLETE.** README `Question 02` cites `js/authentication.js` (`scoreInterval`, `scoreRhythm`, `DEFAULT_TOLERANCE`) and `js/app.js` (`ACCEPTANCE_THRESHOLD`, `DEFAULT_TOLERANCE_PERCENT`, `getTolerance()`, `updateToleranceUI()`, `buildComparisonResult()`, `updateDisplayedScoreForToleranceChange()`, tolerance slider `input` handler). Math verified: expected 200ms, actual 300ms, tolerance 30% => denominator 60ms, ratio 1.6667, clamped score **0%**; threshold remains fixed at 70%.
- **Verification evidence:** README image refs resolve (13, 0 missing); no `CAPTURE PENDING`/pending badges; Q1/Q2 strings and code refs present; local HTTP smoke (Playwright+Edge) loaded landing+app, CTA worked, set-passphrase smoke passed, 0 page/console/request errors.

## Next development phase (remaining Phase 5 work)
**Phase 5: Demo Assets + Browser Verification (remaining)**
1. Record genuine screen-capture GIFs from real app interaction if desired (do not fake).
2. Replace README demo link placeholder with a real deployment URL if/when deployed.
3. Verify Canvas motion, pointer light, scroll reveals, reduced-motion, mobile overflow, and Enter-key submission in a live visual browser.
4. Optional: add a passphrase visibility toggle and confirm passphrase hint behavior for demos.
5. Keep timing/enrollment/auth/storage logic unchanged unless a real bug is found.

## Instructions for the next AI coding session
- Read this `context.md` first.
- Do not rebuild from scratch; reuse `timing.js`, `enrollment.js`, `authentication.js`, `storage.js`.
- Preserve the no-framework, no-backend constraint.
- Keep `index.html` as the landing page and `app.html` as the working console; both use ordered classic scripts with a `window.CadenceLock` namespace and should run from `file://` or a static server.
- The comparison result object in `js/app.js` (`buildComparisonResult` / `lastAuthComparison`) is the visualization source of truth.
- Do not add key listeners in `js/landing.js` or `js/app-shell.js`; timing capture must remain isolated to `js/timing.js` on the two app inputs.
- README is now product-facing; do not add fake screenshots or claim deployment/testing that has not happened.
- If you change behavior, update `context.md` (tests, limitations, next steps) before finishing.
- Prefer small, testable UI additions over refactors.
