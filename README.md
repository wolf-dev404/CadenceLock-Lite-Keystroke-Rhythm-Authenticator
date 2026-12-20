<div align="center">

# CadenceLock <sub><sup>**LITE**</sup></sub>

### Your password is what you type. Your rhythm is who you are.

**CadenceLock (Lite)** is a browser-only keystroke dynamics authentication demo. It enrolls a passphrase, learns the timing rhythm between your keystrokes, and unlocks only when both the passphrase and the typing cadence match the saved profile.

<br>

[![Status](https://img.shields.io/badge/status-Phase%204%20UI%20redesign-2f7cff?style=for-the-badge)](./context.md)
[![Stack](https://img.shields.io/badge/stack-HTML%20%7C%20CSS%20%7C%20Vanilla%20JS-2f7cff?style=for-the-badge)](./README.md)
[![Timing](https://img.shields.io/badge/timing-Performance%20API-ffe500?style=for-the-badge)](./js/timing.js)
[![Storage](https://img.shields.io/badge/storage-LocalStorage-2f7cff?style=for-the-badge)](./js/storage.js)
[![Threshold](https://img.shields.io/badge/threshold-70%25-ffe500?style=for-the-badge)](./js/authentication.js)
[![Runtime](https://img.shields.io/badge/runtime-browser%20only-ffe500?style=for-the-badge)](./index.html)

<br>

<p align="center">
  <img src="./assets/readme/hero.png" alt="CadenceLock hero artwork showing a futuristic biometric keyboard with glowing keystroke rhythm signals, timing labels, and a dark cybersecurity aesthetic" width="100%">
</p>

<p align="center">
  <sub><strong>CadenceLock signal capture concept</strong> — original repository artwork depicting keystroke rhythm, inter-key latency, and biometric verification identity.</sub>
</p>

<br>

</div>

---

<p align="center">
  <img src="https://img.shields.io/badge/01%20WHY%20CADENCELOCK-2f7cff?style=for-the-badge" alt="Why CadenceLock">
</p>

## WHY CADENCELOCK

<table>
  <tr>
    <td width="33%" align="center">
      <img src="https://img.shields.io/badge/01-passphrase%20%2B%20rhythm-2f7cff?style=flat-square" alt="Passphrase plus rhythm"><br><br>
      <strong>Passphrase + Rhythm</strong><br><br>
      Access requires the correct passphrase <em>and</em> a matching typing cadence. The passphrase alone never unlocks the app.
    </td>
    <td width="33%" align="center">
      <img src="https://img.shields.io/badge/02-real%20timing-2f7cff?style=flat-square" alt="Real keystroke timing"><br><br>
      <strong>Real Keystroke Timing</strong><br><br>
      High-resolution <code>performance.now()</code> timing captures the pauses between printable key presses.
    </td>
    <td width="33%" align="center">
      <img src="https://img.shields.io/badge/03-deterministic%20score-ffe500?style=flat-square" alt="Deterministic scoring"><br><br>
      <strong>Deterministic Scoring</strong><br><br>
      A transparent interval-by-interval formula produces an explainable similarity percentage.
    </td>
  </tr>
  <tr>
    <td width="33%" align="center">
      <img src="https://img.shields.io/badge/04-three%20attempt%20enrollment-2f7cff?style=flat-square" alt="Three attempt enrollment"><br><br>
      <strong>Three-Attempt Enrollment</strong><br><br>
      The profile is created from three valid typing samples, averaged position by position.
    </td>
    <td width="33%" align="center">
      <img src="https://img.shields.io/badge/05-tolerance%20control-2f7cff?style=flat-square" alt="Tolerance control"><br><br>
      <strong>Adjustable Tolerance</strong><br><br>
      The slider controls how much timing deviation is allowed per interval; the unlock threshold stays fixed at 70%.
    </td>
    <td width="33%" align="center">
      <img src="https://img.shields.io/badge/06-visual%20comparison-ffe500?style=flat-square" alt="Visual comparison"><br><br>
      <strong>Visual Comparison</strong><br><br>
      Expected and actual cadence bars make each interval match or mismatch easy to understand.
    </td>
  </tr>
</table>

---

<p align="center">
  <img src="https://img.shields.io/badge/02%20WORKFLOWS-2f7cff?style=for-the-badge" alt="Workflows">
  <img src="https://img.shields.io/badge/enrollment-2f7cff?style=flat-square" alt="Enrollment color">
  <img src="https://img.shields.io/badge/authentication-2f7cff?style=flat-square" alt="Authentication color">
  <img src="https://img.shields.io/badge/decision-ffe500?style=flat-square" alt="Decision color">
  <img src="https://img.shields.io/badge/success-ffe500?style=flat-square" alt="Success color">
  <img src="https://img.shields.io/badge/denied-ff2f3a?style=flat-square" alt="Denied color">
</p>

## HOW IT WORKS

### Diagram A — Complete User Journey

```mermaid
flowchart TD
    classDef startNode fill:#18212c,stroke:#2f7cff,color:#e8eef3,stroke-width:1.5px;
    classDef enrollNode fill:#0b2d3a,stroke:#2f7cff,color:#e8eef3,stroke-width:1.5px;
    classDef authNode fill:#12213c,stroke:#2f7cff,color:#e8eef3,stroke-width:1.5px;
    classDef decisionNode fill:#111318,stroke:#ffe500,color:#ffffff,stroke-width:1.5px;
    classDef successNode fill:#1c1905,stroke:#ffe500,color:#f4f4f0,stroke-width:2px;
    classDef failNode fill:#351a20,stroke:#ff2f3a,color:#f4f4f0,stroke-width:2px;
    classDef storageNode fill:#1a2633,stroke:#a9b7c5,color:#e8eef3,stroke-width:1.5px;

    START([START]):::startNode --> OPEN[Open CadenceLock]:::startNode
    OPEN --> PROFILE{Enrolled profile exists?}:::decisionNode
    PROFILE -->|NO| SET[Choose a passphrase]:::enrollNode
    SET --> TYPE3[Type it three times]:::enrollNode
    TYPE3 --> CAPTURE1[Capture timing between keys]:::enrollNode
    CAPTURE1 --> AVG[Calculate average typing rhythm]:::enrollNode
    AVG --> SAVE[(Save profile in browser LocalStorage)]:::storageNode
    SAVE --> AUTH[Enter authentication mode]:::authNode
    PROFILE -->|YES| AUTH
    AUTH --> ENTER[Type saved passphrase]:::authNode
    ENTER --> CAPTURE2[Capture current keystroke timing]:::authNode
    CAPTURE2 --> COMPARE[Compare current rhythm with saved rhythm]:::authNode
    COMPARE --> SCORE[Calculate similarity percentage]:::authNode
    SCORE --> CHECK{"Correct passphrase AND score >= 70%?"}:::decisionNode
    CHECK -->|YES| UNLOCK([UNLOCKED]):::successNode
    CHECK -->|NO| DENY([ACCESS DENIED]):::failNode
```

### Diagram B — Enrollment Explained

```mermaid
flowchart TD
    classDef enrollNode fill:#0b2d3a,stroke:#2f7cff,color:#e8eef3,stroke-width:1.5px;
    classDef decisionNode fill:#111318,stroke:#ffe500,color:#ffffff,stroke-width:1.5px;
    classDef successNode fill:#1c1905,stroke:#ffe500,color:#f4f4f0,stroke-width:2px;
    classDef failNode fill:#351a20,stroke:#ff2f3a,color:#f4f4f0,stroke-width:2px;
    classDef storageNode fill:#1a2633,stroke:#a9b7c5,color:#e8eef3,stroke-width:1.5px;

    A[User chooses passphrase]:::enrollNode --> B[Type passphrase - Attempt 1]:::enrollNode
    B --> C{Attempt valid?}:::decisionNode
    C -->|NO| C1[Show clear error]:::failNode
    C1 --> B
    C -->|YES| D[Type passphrase - Attempt 2]:::enrollNode
    D --> E{Attempt valid?}:::decisionNode
    E -->|NO| E1[Show clear error]:::failNode
    E1 --> D
    E -->|YES| F[Type passphrase - Attempt 3]:::enrollNode
    F --> G{Attempt valid?}:::decisionNode
    G -->|NO| G1[Show clear error]:::failNode
    G1 --> F
    G -->|YES| H[Collect three valid timing samples]:::enrollNode
    H --> I[Calculate average interval at each position]:::enrollNode
    I --> J[Generate rhythm profile]:::enrollNode
    J --> K[(Save to LocalStorage)]:::storageNode
    K --> L([Enrollment successful]):::successNode
```

### Diagram C — Authentication Explained

```mermaid
flowchart TD
    classDef authNode fill:#12213c,stroke:#2f7cff,color:#e8eef3,stroke-width:1.5px;
    classDef decisionNode fill:#111318,stroke:#ffe500,color:#ffffff,stroke-width:1.5px;
    classDef successNode fill:#1c1905,stroke:#ffe500,color:#f4f4f0,stroke-width:2px;
    classDef failNode fill:#351a20,stroke:#ff2f3a,color:#f4f4f0,stroke-width:2px;
    classDef scoreNode fill:#111318,stroke:#ffe500,color:#ffffff,stroke-width:1.5px;

    A[User enters passphrase]:::authNode --> B{Is it the correct passphrase?}:::decisionNode
    B -->|NO| DENY([ACCESS DENIED]):::failNode
    B -->|YES| C[Capture timing intervals]:::authNode
    C --> D[Compare with enrolled rhythm profile]:::authNode
    D --> E[Calculate similarity score]:::scoreNode
    E --> F{"Is score >= 70%?"}:::decisionNode
    F -->|YES| UNLOCK([UNLOCKED]):::successNode
    F -->|NO| DENY2([ACCESS DENIED]):::failNode
```

---

<p align="center">
  <img src="https://img.shields.io/badge/03%20CONCEPT-keystroke%20dynamics-ffe500?style=for-the-badge" alt="Keystroke dynamics concept">
</p>

## WHAT IS KEYSTROKE AUTHENTICATION?

Imagine two people typing the same word:

`HELLO`

Both type the same characters. But their rhythm is different. One person may pause slightly before the second `L`; another may type the final `O` quickly.

CadenceLock measures those tiny pauses and turns them into a rhythm profile. When someone tries to unlock the app, the new rhythm is compared against the saved profile.

**Inter-key latency** is the time difference between two consecutive character keydown events. CadenceLock measures it with the browser's high-resolution `performance.now()` API.

<p align="center">
  <img src="./assets/readme/biometric-science.png" alt="Biometric science artwork showing keyboard keys connected to a rhythm signature graph with expected and actual inter-key latency signals" width="100%">
</p>

<p align="center">
  <sub><strong>Keystroke dynamics, visualized</strong> — original artwork illustrating how identical characters can produce distinct timing signatures.</sub>
</p>

> The table below is an **illustrative example only** — these are not actual measured results from this repository.

| Key transition | Expected gap | New attempt |
|---|---:|---:|
| `H → E` | 180 ms | 190 ms |
| `E → L` | 220 ms | 215 ms |
| `L → L` | 150 ms | 170 ms |
| `L → O` | 250 ms | 240 ms |

---

<p align="center">
  <img src="https://img.shields.io/badge/04%20ANALYTICS-interval%20score-ffe500?style=for-the-badge" alt="Scoring analytics">
</p>

## SCORING ALGORITHM

The scoring logic is implemented in [`js/authentication.js`](./js/authentication.js).

```text
intervalScore = max(0, 1 - abs(actual - expected) / (expected * tolerance)) * 100
```

| Variable | Meaning |
|---|---|
| `actual` | Measured interval from the current typing attempt (ms) |
| `expected` | Averaged enrolled interval from the saved profile (ms) |
| `tolerance` | Allowed relative deviation, passed as a ratio (e.g. `0.30` = 30%) |

### Worked example

```text
Expected interval = 200 ms
Actual interval   = 300 ms
Tolerance         = 50% = 0.50

Score = max(0, 1 - abs(300 - 200) / (200 * 0.50)) * 100
Score = max(0, 1 - 100 / 100) * 100
Score = 0%
```

| Tolerance | Allowed absolute deviation | Result for 300 ms actual vs 200 ms expected |
|---|---:|---|
| `50%` / `0.50` | `200 * 0.50 = 100 ms` | `0%`: the 100 ms deviation consumes the full allowance |
| `30%` / `0.30` | `200 * 0.30 = 60 ms` | `0%`: the 100 ms deviation exceeds the allowance |

The **final similarity percentage** is the average of all individual interval scores.

The **tolerance slider** controls how much timing deviation is allowed for each interval. It is **not** the final acceptance threshold. The acceptance threshold is fixed at **70%**.

---

<p align="center">
  <img src="https://img.shields.io/badge/05%20ARCHITECTURE-local%20modules-2f7cff?style=for-the-badge" alt="Architecture">
</p>

## SYSTEM ARCHITECTURE

<p align="center">
  <img src="./assets/readme/architecture-visual.png" alt="Architecture visual showing three stages: capture keystroke timing, build a local rhythm profile, and verify access with a 70 percent threshold" width="100%">
</p>

<p align="center">
  <sub><strong>Local verification pipeline</strong> — capture, profile, and verify. No backend, no cloud, no external services.</sub>
</p>

```mermaid
flowchart TD
    classDef uiNode fill:#18212c,stroke:#2f7cff,color:#e8eef3,stroke-width:1.5px;
    classDef appNode fill:#12213c,stroke:#2f7cff,color:#e8eef3,stroke-width:1.5px;
    classDef engineNode fill:#0b2d3a,stroke:#2f7cff,color:#e8eef3,stroke-width:1.5px;
    classDef scoreNode fill:#111318,stroke:#ffe500,color:#ffffff,stroke-width:1.5px;
    classDef storageNode fill:#1a2633,stroke:#a9b7c5,color:#e8eef3,stroke-width:1.5px;

    USER[USER]:::uiNode --> LANDING[LANDING PAGE<br/>index.html + css/landing.css]:::uiNode
    LANDING --> UI[APP CONSOLE<br/>app.html + css/style.css]:::uiNode
    UI --> APP[VANILLA JAVASCRIPT APPLICATION<br/>js/app.js]:::appNode

    APP --> TIMING[Timing Engine<br/>js/timing.js<br/>performance.now capture, paste blocking, backspace sync]:::engineNode
    APP --> ENROLL[Enrollment Engine<br/>js/enrollment.js<br/>3 attempts, validation, averaged profile]:::engineNode
    APP --> AUTH[Authentication Engine<br/>js/app.js<br/>passphrase gate, decision, UI state]:::appNode
    APP --> SCORE[Scoring Logic<br/>js/authentication.js<br/>intervalScore + scoreRhythm]:::scoreNode

    ENROLL --> STORE[(LOCAL STORAGE<br/>js/storage.js<br/>profile + last 5 attempts)]:::storageNode
    AUTH --> STORE
    SCORE --> AUTH
    TIMING --> ENROLL
    TIMING --> AUTH
```

No backend, database, framework, or external library is used.

---

<p align="center">
  <img src="https://img.shields.io/badge/06%20STACK-coordinated%20palette-2f7cff?style=for-the-badge" alt="Technology stack">
</p>

## TECHNOLOGY STACK

![HTML5](https://img.shields.io/badge/HTML5-2f7cff?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-2f7cff?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ffe500?style=for-the-badge&logo=javascript&logoColor=white)
![Performance API](https://img.shields.io/badge/Performance%20API-2f7cff?style=for-the-badge)
![LocalStorage](https://img.shields.io/badge/LocalStorage-2f7cff?style=for-the-badge)
![Git](https://img.shields.io/badge/Git-ffe500?style=for-the-badge&logo=git&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-0b1014?style=for-the-badge&logo=vercel&logoColor=white)

> Vercel badge is included as a deployment option only. No confirmed deployment URL exists in the repository documentation yet.

---

<p align="center">
  <img src="https://img.shields.io/badge/07%20PRODUCT%20FEATURES-demo%20ready-2f7cff?style=for-the-badge" alt="Product features">
</p>

## FEATURES

<table>
  <tr>
    <td width="33%" align="center">
      <img src="https://img.shields.io/badge/BIOMETRIC%20ENROLLMENT-2f7cff?style=for-the-badge" alt="Biometric enrollment"><br><br>
      <strong>Three-attempt enrollment</strong><br>Builds a profile only after three valid passphrase attempts.<br><br>
      <strong>Custom passphrase</strong><br>Users choose the passphrase used for enrollment and authentication.<br><br>
      <strong>High-resolution timing</strong><br>Uses <code>performance.now()</code> for precise inter-key intervals.<br><br>
      <strong>Backspace handling</strong><br>Timing state stays synchronized when characters are removed.<br><br>
      <strong>Held-key repeat prevention</strong><br><code>event.repeat</code> events are ignored.<br><br>
      <strong>Paste prevention</strong><br>Clipboard and drop insertions are blocked.
    </td>
    <td width="33%" align="center">
      <img src="https://img.shields.io/badge/RHYTHM%20AUTHENTICATION-2f7cff?style=for-the-badge" alt="Rhythm authentication"><br><br>
      <strong>Rhythm similarity scoring</strong><br>Deterministic interval-by-interval scoring.<br><br>
      <strong>Adjustable tolerance</strong><br>Slider from 5% to 100%, default 30%.<br><br>
      <strong>Unlock / denial feedback</strong><br>Clear passphrase, similarity, threshold, tolerance, and decision output.<br><br>
      <strong>Browser profile persistence</strong><br>Profile is stored locally and reloaded on return.<br><br>
      <strong>Passphrase-first decision</strong><br>A wrong passphrase is denied before rhythm scoring is used to unlock.
    </td>
    <td width="33%" align="center">
      <img src="https://img.shields.io/badge/LIVE%20ANALYTICS-ffe500?style=for-the-badge" alt="Live analytics"><br><br>
      <strong>Cadence visualization</strong><br>Expected vs actual bars with per-interval scores.<br><br>
      <strong>Interval-level comparison</strong><br>Each enrolled interval is compared with the current attempt.<br><br>
      <strong>Similarity feedback</strong><br>The decision panel shows the score, tolerance, threshold, and outcome.<br><br>
      <strong>Last-five attempt history</strong><br>Recent authentication attempts persist in LocalStorage.
    </td>
  </tr>
</table>

---

<p align="center">
  <img src="https://img.shields.io/badge/08%20UI%20EVIDENCE-gallery%20pending-ff2f3a?style=for-the-badge" alt="UI evidence gallery">
</p>

## VISUAL GALLERY & DEMO

### Real application screenshots

Captured from the actual CadenceLock console running locally in a browser (Playwright + Edge, local `file://` run).

<table>
  <tr>
    <td width="50%">
      <img src="./assets/readme/dashboard.png" alt="Real CadenceLock dashboard screenshot showing the enrollment console before a profile is created" width="100%">
      <br>
      <sub><strong>Dashboard</strong> — Enrollment console in its clean, ready state.</sub>
    </td>
    <td width="50%">
      <img src="./assets/readme/enrollment.png" alt="Real CadenceLock enrollment screenshot showing passphrase setup and attempt progress during enrollment" width="100%">
      <br>
      <sub><strong>Enrollment</strong> — Passphrase set and rhythm samples being captured.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="./assets/readme/unlocked.png" alt="Real CadenceLock screenshot showing a successful UNLOCKED authentication decision" width="100%">
      <br>
      <sub><strong>Unlocked</strong> — Correct passphrase plus matching cadence passes the 70% gate.</sub>
    </td>
    <td width="50%">
      <img src="./assets/readme/access-denied.png" alt="Real CadenceLock screenshot showing an ACCESS DENIED authentication decision for mismatched rhythm" width="100%">
      <br>
      <sub><strong>Access denied</strong> — Same passphrase, wrong rhythm: access rejected.</sub>
    </td>
  </tr>
  <tr>
    <td colspan="2">
      <img src="./assets/readme/cadence-comparison.png" alt="Real CadenceLock screenshot showing expected versus actual cadence interval comparison bars and per-interval scores" width="100%">
      <br>
      <sub><strong>Cadence comparison</strong> — Expected vs. actual intervals with per-interval scores from a real authentication run.</sub>
    </td>
  </tr>
</table>

### Biometric signal loop

<p align="center">
  <img src="./assets/readme/biometric-loop.gif" alt="Animated biometric signal loop showing moving rhythm waves, timing nodes, and key pulses in CadenceLock colors" width="100%">
</p>

<p align="center">
  <sub><strong>Signal loop</strong> — original generated animation representing live inter-key rhythm capture (not a screen recording).</sub>
</p>

### Real screen recordings

No real screen-recording GIFs are included in this repository yet. The static screenshots above are actual captured app states; any future GIFs should be recorded from real interactions only.

**Demo link:** `https://<your-deployment-url>` — add a confirmed deployment URL when available.

---

<p align="center">
  <img src="https://img.shields.io/badge/09%20INSTALL-local%20browser-ffe500?style=for-the-badge" alt="Installation">
</p>

## INSTALLATION

CadenceLock is a static browser application. No package installation is required.

```bash
git clone <repository-url>
cd "CadenceLock (Lite) — Keystroke Rhythm Authenticator"
```

Then either:

1. Open `index.html` directly in a modern browser to view the landing page, then use **Experience CadenceLock** or **Launch app** to enter `app.html`, or
2. Open `app.html` directly to skip the overview and use the verification console, or
3. Use a local development server such as **VS Code Live Server**.

If using Live Server:

1. Open the project folder in VS Code.
2. Right-click `index.html`.
3. Select **Open with Live Server**.
4. Use the landing page CTA to enter the application.
5. Enroll a passphrase, then switch to **Authenticate** to test unlock behavior.

The interface uses native HTML, CSS, SVG, Canvas, and Vanilla JavaScript only. No package installation or framework is required.

---

<p align="center">
  <img src="https://img.shields.io/badge/10%20SECURITY%20REALITY-prototype%20scope-ff2f3a?style=for-the-badge" alt="Security reality">
</p>

## HACKATHON SUBMISSION Q&A

### Question 01

> "If I type 5 letters, hit Backspace twice, and then hold Shift for a capital letter, how does your keydown handler keep the timestamps synced with the actual text? Show me where you handle that in your code."

**Where:** `js/timing.js` — `createTimingTracker()` (factory) with `handleKeyDown()`, `handleBeforeInput()`, `handleInput()`, `reset()`, and `getIntervals()`.

**Actual mechanism (verified against current source):**

1. **5 printable letters typed**
   - `handleKeyDown(event)` (`js/timing.js`, `createTimingTracker`): ignores `ctrl/alt/meta`, ignores `event.repeat` (held-key repeats), and ignores non-printable keys via `IS_PRINTABLE_KEY(key)` (`key.length === 1`).
   - For each printable key, it stores a *pending* high-resolution timestamp: `pendingTimestamp = performance.now();` (it does not push into the timestamp array yet).
   - On the matching `input` event, `handleInput()` computes a common-prefix/common-suffix diff between `oldValue` and `newValue`. For a normal single-character insert (`insertedCount === 1`), it commits the pending timestamp at the insertion index: `timestamps.splice(prefix, 0, ts)`. After 5 letters, `timestamps.length === 5` and matches the 5 characters in the input.

2. **Backspace twice**
   - `Backspace` keydown is not printable (`"Backspace".length !== 1`), so `handleKeyDown()` returns without recording a timestamp.
   - When the browser removes characters, `handleInput()` diffs the old/new values, finds `removedCount > 0`, and removes the corresponding timestamp entries: `timestamps.splice(prefix, removedCount)`.
   - This happens twice (once per backspace), so the two removed characters' timestamps are removed and no stale timestamps remain. The timestamp array stays lockstep with the actual input text.

3. **Hold Shift for a capital letter**
   - `Shift` keydown is ignored by `IS_PRINTABLE_KEY()` because `"Shift".length !== 1`; no timestamp is recorded for Shift itself.
   - `event.repeat` is ignored for held keys, so holding Shift does not create repeated timestamp entries.
   - The capital letter key (e.g. `"A"`) is a single printable character (`key.length === 1`) and is not blocked by the modifier check (the code only blocks Ctrl/Alt/Meta). `handleKeyDown()` records `pendingTimestamp = performance.now()` for that capital letter.
   - `handleInput()` then inserts that one timestamp at the correct diff position, keeping timestamps aligned with the final text.

4. **Sync/defense guards (same module)**
   - `handleBeforeInput()` blocks paste/drop/replacement/yank and multi-char `insertText` insertions (`preventDefault()` + clears pending timestamp) to keep timing honest.
   - `handleInput()` resets timing if a multi-char insertion slips through, and enforces lockstep at the end (`timestamps` trimmed or cleared if its length does not match `newValue.length`).
   - `reset()` clears `timestamps`, pending timestamp, and the input value.

**Code references (actual):**
- `js/timing.js` — `IS_PRINTABLE_KEY` (printable single-char check)
- `js/timing.js` — `createTimingTracker(inputEl)` (state: `timestamps`, `pendingTimestamp`, `lastValue`)
- `js/timing.js` — `handleKeyDown()` (ignores repeat/modifiers/non-printable; records `performance.now()`)
- `js/timing.js` — `handleBeforeInput()` / `handlePaste()` / `handleDrop()` (blocks non-typed insertion)
- `js/timing.js` — `handleInput()` (common-prefix/common-suffix diff; splice removed timestamps; insert pending timestamp; lockstep safety)
- `js/timing.js` — `reset()`, `getTimestamps()`, `getIntervals()`

---

### Question 02

> "Open your scoring function. If the saved gap between two keys is 200ms and I type it in 300ms, what exact score does your code give me, and what changes when I drag the tolerance slider?"

**Where (actual implementation):**
- Scoring formula: `js/authentication.js` — `scoreInterval(actual, expected, tolerance = DEFAULT_TOLERANCE)` and `scoreRhythm()`
- Default tolerance constant: `js/authentication.js` — `DEFAULT_TOLERANCE = 0.35`
- App threshold/tolerance wiring: `js/app.js` — `ACCEPTANCE_THRESHOLD = 70`, `DEFAULT_TOLERANCE_PERCENT = 30`, `getTolerance()`, `updateToleranceUI()`, `buildComparisonResult()`, `updateDisplayedScoreForToleranceChange()`
- Slider event: `js/app.js` — `toleranceSlider.addEventListener('input', ...)`

**Actual formula (from `scoreInterval`):**
```text
denominator = abs(expected * tolerance)
ratio = abs(actual - expected) / denominator
score = clamp01(1 - ratio) * 100
```
(Invalid numbers/tolerance return score 0; `expected === 0` is handled specially; result is clamped to 0–100.)

**Step-by-step calculation (given values):**
```text
Expected interval = 200 ms
Actual interval   = 300 ms
Difference        = |300 - 200| = 100 ms
```

At the app's default tolerance (**30% = 0.30**, `DEFAULT_TOLERANCE_PERCENT = 30` in `app.js`):
```text
tolerance   = 0.30
denominator = 200 * 0.30 = 60 ms
ratio       = 100 / 60 = 1.6667
raw score   = 1 - 1.6667 = -0.6667
clamped     = max(0, -0.6667) = 0
final score = 0 * 100 = 0%
```

**Exact score for 200ms expected / 300ms actual at 30% tolerance: `0%`.**

**What changes when you drag the tolerance slider (`js/app.js`):**
- `getTolerance()` reads the slider value (clamped 5–100%), and `getToleranceRatio()` converts it to a ratio (`percent / 100`).
- `updateToleranceUI()` updates the displayed tolerance label/value and slider fill.
- The slider `input` handler recalculates the last passphrase-matched comparison via `updateDisplayedScoreForToleranceChange()` (calls `buildComparisonResult()` with the new tolerance) so the displayed similarity/feedback update immediately.
- For new unlock attempts, `buildComparisonResult()` passes `tolerance: getToleranceRatio()` into `scoreRhythm(actualIntervals, expectedIntervals, { tolerance })`.
- The acceptance rule stays fixed: `ACCEPTANCE_THRESHOLD = 70` and `success = passphraseMatch && comparison.lengthMatch && !comparison.error && comparison.similarity >= ACCEPTANCE_THRESHOLD`.

**Same example at other tolerances (same formula):**
| Tolerance | Denominator (`200 * t`) | Ratio (`100 / denom`) | Exact score |
|---:|---:|---:|---:|
| 30% (default) | 60 ms | 1.6667 | 0% |
| 50% | 100 ms | 1.0000 | 0% |
| 60% | 120 ms | 0.8333 | 16.67% |
| 100% | 200 ms | 0.5000 | 50% |

So dragging tolerance higher gives this interval more allowed deviation (higher score), but unlock still requires overall similarity **>= 70%** and a correct passphrase.

---
## LIMITATIONS & FUTURE SCOPE

### Current prototype reality

- Rhythm profiles are stored in browser **LocalStorage**.
- Verification happens entirely client-side.
- LocalStorage and client-side JavaScript can be modified by someone with browser access.
- This is a demonstration of keystroke dynamics, not production-grade secure biometric authentication.

### Future possibilities

- Server-side verification.
- Secure encrypted profile storage.
- Database-backed profiles.
- Multi-user authentication.
- More advanced timing normalization and anomaly detection.

---

<p align="center">
  <img src="https://img.shields.io/badge/11%20STRUCTURE-vanilla%20modules-2f7cff?style=for-the-badge" alt="Project structure">
</p>

## PROJECT STRUCTURE

```text
CadenceLock (Lite) — Keystroke Rhythm Authenticator/
├── index.html
├── app.html
├── context.md
├── README.md
├── LICENSE
├── .gitattributes
├── css/
│   ├── landing.css
│   └── style.css
├── js/
│   ├── app.js
│   ├── app-shell.js
│   ├── landing.js
│   ├── timing.js
│   ├── enrollment.js
│   ├── authentication.js
│   └── storage.js
└── assets/
    ├── graphics/
    ├── images/
    ├── videos/
    └── readme/
```

| Module | Responsibility |
|---|---|
| [`index.html`](./index.html) | Cinematic landing page with product story, science explainer, capability map, demo slots, and CTA. |
| [`app.html`](./app.html) | Redesigned Enrollment and Authentication console that preserves the application workflow. |
| [`js/landing.js`](./js/landing.js) | Landing-only Canvas signal, scroll tracking, pointer tracking, reveals, and illustrative rhythm modes. |
| [`js/app-shell.js`](./js/app-shell.js) | App-only scroll progress, pointer light, and panel reveals; no key listeners. |
| [`js/app.js`](./js/app.js) | UI wiring, mode switching, enrollment/auth flows, visualization rendering, and feedback. |
| [`js/timing.js`](./js/timing.js) | Keystroke capture with `performance.now()`, paste blocking, repeat filtering, and timing synchronization. |
| [`js/enrollment.js`](./js/enrollment.js) | Three-attempt validation, interval averaging, and rhythm profile generation. |
| [`js/authentication.js`](./js/authentication.js) | Deterministic interval scoring and similarity report generation. |
| [`js/storage.js`](./js/storage.js) | LocalStorage save/load/clear for the profile and last-five auth history. |

---

## CONTRIBUTORS & CREDITS

Contributor information is not stored in the current repository context.

- **Contributors:** _Add confirmed names here._
- **Credits:** Built as a vanilla HTML/CSS/JavaScript hackathon demonstration of keystroke dynamics.

---

<div align="center">

### CadenceLock (Lite)

<img src="https://img.shields.io/badge/local--first-2f7cff?style=for-the-badge" alt="Local first">
<img src="https://img.shields.io/badge/explainable--by--design-ffe500?style=for-the-badge" alt="Explainable by design">
<img src="https://img.shields.io/badge/browser--only-2f7cff?style=for-the-badge" alt="Browser only">

**Browser-only. Local-first. Explainable by design.**

</div>
