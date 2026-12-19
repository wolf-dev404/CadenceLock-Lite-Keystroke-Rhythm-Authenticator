# CadenceLock (Lite)

Browser-based keystroke rhythm authenticator (Phase 1 core foundation).

## Run

Open `index.html` in a modern browser, or serve the folder locally:

```powershell
# from the project folder
python -m http.server 8000
# then open http://localhost:8000
```

No build step, no dependencies.

## What works (Phase 1)

- Keystroke timing capture using `performance.now()` (printable keydown only)
- Ignores held-key repeats, modifier keys, and paste/drop
- Backspace/delete keeps timestamps synchronized with the input value
- Inter-key interval calculation
- Enrollment logic: 3 matching attempts -> averaged rhythm profile saved to LocalStorage
- Deterministic similarity scoring with per-interval match details
- Basic functional test UI (no final styling yet)

## Project structure

- `index.html` - basic test interface
- `css/style.css` - minimal functional styling
- `js/timing.js` - timing capture + sync
- `js/enrollment.js` - enrollment/profile creation
- `js/authentication.js` - similarity scoring
- `js/storage.js` - LocalStorage helpers
- `js/app.js` - UI wiring
- `context.md` - handoff/context for next AI session

## Notes

- Data stays in the browser (LocalStorage). No backend.
- This is a hackathon prototype, not production authentication.
