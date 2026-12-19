<div align="center">

# CadenceLock <sub><sup>**LITE**</sup></sub>

### Your password is what you type. Your rhythm is who you are.

**CadenceLock (Lite)** is a browser-only keystroke dynamics authentication demo. It enrolls a passphrase, learns the timing rhythm between your keystrokes, and unlocks only when both the passphrase and the typing cadence match the saved profile.

<br>

[![Status](https://img.shields.io/badge/status-Phase%203%20complete-35d7ff?style=for-the-badge)](./context.md)
[![Stack](https://img.shields.io/badge/stack-HTML%20%7C%20CSS%20%7C%20Vanilla%20JS-4f8cff?style=for-the-badge)](./README.md)
[![Timing](https://img.shields.io/badge/timing-PerformanceAPI-8a7dff?style=for-the-badge)](./js/timing.js)
[![Storage](https://img.shields.io/badge/storage-LocalStorage-35d7ff?style=for-the-badge)](./js/storage.js)

<br>

<img src="assets/readme/hero.png" alt="CadenceLock hero banner placeholder" width="900">

<sub>**Hero image placeholder** — `assets/readme/hero.png` is not included yet. Replace with a branded product banner before publication.</sub>

<br>

</div>

---

<div align="center">

## WHY CADENCELOCK

</div>

<table>
  <tr>
    <td width="33%" align="center"><strong>Passphrase + Rhythm</strong><br><br>Access requires the correct passphrase <em>and</em> a matching typing cadence. The passphrase alone never unlocks the app.</td>
    <td width="33%" align="center"><strong>Real Keystroke Timing</strong><br><br>High-resolution <code>performance.now()</code> timing captures the pauses between printable key presses.</td>
    <td width="33%" align="center"><strong>Deterministic Scoring</strong><br><br>A transparent interval-by-interval formula produces an explainable similarity percentage.</td>
  </tr>
  <tr>
    <td width="33%" align="center"><strong>Three-Attempt Enrollment</strong><br><br>The profile is created from three valid typing samples, averaged position by position.</td>
    <td width="33%" align="center"><strong>Adjustable Tolerance</strong><br><br>The slider controls how much timing deviation is allowed per interval; the unlock threshold stays fixed at 70%.</td>
    <td width="33%" align="center"><strong>Visual Comparison</strong><br><br>Expected and actual cadence bars make each interval match or mismatch easy to understand.</td>
  </tr>
</table>

---

## HOW IT WORKS

### Diagram A — Complete User Journey

```mermaid
flowchart TD
    START([START]) --> OPEN[Open CadenceLock]
    OPEN --> PROFILE{Enrolled profile exists?}

    PROFILE -->|NO| SET[Choose a passphrase]
    SET --> TYPE3[Type it three times]
    TYPE3 --> CAPTURE1[Capture timing between keys]
    CAPTURE1 --> AVG[Calculate average typing rhythm]
    AVG --> SAVE[(Save profile in browser LocalStorage)]
    SAVE --> AUTH[Enter authentication mode]

    PROFILE -->|YES| AUTH
    AUTH --> ENTER[Type saved passphrase]
    ENTER --> CAPTURE2[Capture current keystroke timing]
    CAPTURE2 --> COMPARE[Compare current rhythm with saved rhythm]
    COMPARE --> SCORE[Calculate similarity percentage]
    SCORE --> CHECK{"Correct passphrase AND score >= 70%?"}

    CHECK -->|YES| UNLOCK([UNLOCKED])
    CHECK -->|NO| DENY([ACCESS DENIED])
```

### Diagram B — Enrollment Explained

```mermaid
flowchart TD
    A[User chooses passphrase] --> B[Type passphrase — Attempt 1]
    B --> C{Attempt valid?}
    C -->|NO| C1[Show clear error] --> B
    C -->|YES| D[Type passphrase — Attempt 2]
    D --> E{Attempt valid?}
    E -->|NO| E1[Show clear error] --> D
    E -->|YES| F[Type passphrase — Attempt 3]
    F --> G{Attempt valid?}
    G -->|NO| G1[Show clear error] --> F
    G -->|YES| H[Collect three valid timing samples]
    H --> I[Calculate average interval at each position]
    I --> J[Generate rhythm profile]
    J --> K[(Save to LocalStorage)]
    K --> L([Enrollment successful])
```

### Diagram C — Authentication Explained

```mermaid
flowchart TD
    A[User enters passphrase] --> B{Is it the correct passphrase?}
    B -->|NO| DENY([ACCESS DENIED])
    B -->|YES| C[Capture timing intervals]
    C --> D[Compare with enrolled rhythm profile]
    D --> E[Calculate similarity score]
    E --> F{"Is score >= 70%?"}
    F -->|YES| UNLOCK([UNLOCKED])
    F -->|NO| DENY2([ACCESS DENIED])
```

---

## WHAT IS KEYSTROKE AUTHENTICATION?

Imagine two people typing the same word:

`HELLO`

Both type the same characters. But their rhythm is different. One person may pause slightly before the second `L`; another may type the final `O` quickly.

CadenceLock measures those tiny pauses and turns them into a rhythm profile. When someone tries to unlock the app, the new rhythm is compared against the saved profile.

**Inter-key latency** is the time difference between two consecutive character keydown events. CadenceLock measures it with the browser's high-resolution `performance.now()` API.

> The table below is an **illustrative example only** — these are not actual measured results from this repository.

| Key transition | Expected gap | New attempt |
|---|---:|---:|
| `H → E` | 180 ms | 190 ms |
| `E → L` | 220 ms | 215 ms |
| `L → L` | 150 ms | 170 ms |
| `L → O` | 250 ms | 240 ms |

---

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

The **final similarity percentage** is the average of all individual interval scores.

The **tolerance slider** controls how much timing deviation is allowed for each interval. It is **not** the final acceptance threshold. The acceptance threshold is fixed at **70%**.

---

## SYSTEM ARCHITECTURE

```mermaid
flowchart TD
    USER[USER] --> UI[HTML / CSS INTERFACE<br/>index.html + css/style.css]
    UI --> APP[VANILLA JAVASCRIPT APPLICATION<br/>js/app.js]

    APP --> TIMING[Timing Engine<br/>js/timing.js<br/>performance.now capture, paste blocking, backspace sync]
    APP --> ENROLL[Enrollment Engine<br/>js/enrollment.js<br/>3 attempts, validation, averaged profile]
    APP --> AUTH[Authentication Engine<br/>js/app.js<br/>passphrase gate, decision, UI state]
    APP --> SCORE[Scoring Logic<br/>js/authentication.js<br/>intervalScore + scoreRhythm]

    ENROLL --> STORE[(LOCAL STORAGE<br/>js/storage.js<br/>profile + last 5 attempts)]
    AUTH --> STORE
    SCORE --> AUTH
    TIMING --> ENROLL
    TIMING --> AUTH
```

No backend, database, framework, or external library is used.

---

## TECHNOLOGY STACK

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Performance API](https://img.shields.io/badge/Performance%20API-35d7ff?style=for-the-badge)
![LocalStorage](https://img.shields.io/badge/LocalStorage-4f8cff?style=for-the-badge)
![Git](https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

> Vercel badge is included as a deployment option only. No confirmed deployment URL exists in the repository documentation yet.

---

## FEATURES

<table>
  <tr>
    <td><strong>Three-attempt enrollment</strong><br>Builds a profile only after three valid passphrase attempts.</td>
    <td><strong>Custom passphrase</strong><br>Users choose the passphrase used for enrollment and authentication.</td>
    <td><strong>High-resolution timing</strong><br>Uses <code>performance.now()</code> for precise inter-key intervals.</td>
  </tr>
  <tr>
    <td><strong>Backspace handling</strong><br>Timing state stays synchronized when characters are removed.</td>
    <td><strong>Held-key repeat prevention</strong><br><code>event.repeat</code> events are ignored.</td>
    <td><strong>Paste prevention</strong><br>Clipboard and drop insertions are blocked.</td>
  </tr>
  <tr>
    <td><strong>Rhythm similarity scoring</strong><br>Deterministic interval-by-interval scoring.</td>
    <td><strong>Adjustable tolerance</strong><br>Slider from 5% to 100%, default 30%.</td>
    <td><strong>Cadence visualization</strong><br>Expected vs actual bars with per-interval scores.</td>
  </tr>
  <tr>
    <td><strong>Unlock / denial feedback</strong><br>Clear passphrase, similarity, threshold, tolerance, and decision output.</td>
    <td><strong>Last-five attempt history</strong><br>Recent authentication attempts persist in LocalStorage.</td>
    <td><strong>Browser profile persistence</strong><br>Profile is stored locally and reloaded on return.</td>
  </tr>
</table>

---

## VISUAL GALLERY & DEMO

> **Screenshot status:** The image paths below are reserved for documentation. The `assets/readme/` folder exists, but the screenshot files are not included yet. Capture the named screenshots from the running app and replace the placeholders.

| View | Placeholder |
|---|---|
| Dashboard | <img src="assets/readme/dashboard.png" alt="Dashboard screenshot placeholder" width="420"><br><sub>`assets/readme/dashboard.png` — capture the main Enrollment dashboard.</sub> |
| Enrollment | <img src="assets/readme/enrollment.png" alt="Enrollment screenshot placeholder" width="420"><br><sub>`assets/readme/enrollment.png` — capture passphrase setup and 3-step progress.</sub> |
| Unlocked | <img src="assets/readme/unlocked.png" alt="Unlocked screenshot placeholder" width="420"><br><sub>`assets/readme/unlocked.png` — capture a successful UNLOCKED decision.</sub> |
| Access denied | <img src="assets/readme/access-denied.png" alt="Access denied screenshot placeholder" width="420"><br><sub>`assets/readme/access-denied.png` — capture an ACCESS DENIED decision.</sub> |
| Cadence comparison | <img src="assets/readme/cadence-comparison.png" alt="Cadence comparison screenshot placeholder" width="420"><br><sub>`assets/readme/cadence-comparison.png` — capture expected vs actual interval bars after authentication.</sub> |

**Hero image still needed:** `assets/readme/hero.png`

**Demo link placeholder:** `https://<your-deployment-url>` — replace once a deployment URL is confirmed.

---

## INSTALLATION

CadenceLock is a static browser application. No package installation is required.

```bash
git clone <repository-url>
cd "CadenceLock (Lite) — Keystroke Rhythm Authenticator"
```

Then either:

1. Open `index.html` directly in a modern browser, or
2. Use a local development server such as **VS Code Live Server**.

If using Live Server:

1. Open the project folder in VS Code.
2. Right-click `index.html`.
3. Select **Open with Live Server**.
4. Enroll a passphrase, then switch to **Authenticate** to test unlock behavior.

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

## PROJECT STRUCTURE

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
│   ├── app.js
│   ├── timing.js
│   ├── enrollment.js
│   ├── authentication.js
│   └── storage.js
└── assets/
    └── readme/
```

| Module | Responsibility |
|---|---|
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

**Browser-only. Local-first. Explainable by design.**

</div>
