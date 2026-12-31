# AGENTS.md

Static, no-build birthday site deployed on Netlify (publish dir is the repo root).

## Files
- `index.html` — all 20 scenes (`section.scene#s1..#s20`), intro overlay, HUD, and the ambient layers (aurora, two canvases, grain, hearts).
- `style.css` — design tokens, ambient layers, cards/buttons, a reveal system, per-scene entrance keyframes (`#sN.active`) and emoji motion.
- `app.js` — a single IIFE: text preparation, navigation, interactive moments, canvas particle engines, and Web Audio music.

## Conventions and things that aren't obvious
- On load, JS wraps `.emoji` glyphs in `<span>`s, splits `.script` into `.ch` letters and splits `.quote` text at `<br>` into `.line`s. It also gives each `.content` child (and each card child) a `--d` stagger delay plus the `.rv` class. When adding content, write plain markup and let the JS do this.
- Reveal keyframes use the separate `translate`/`scale` properties rather than `transform`, so they don't conflict with the card tilt (`transform` driven by `--rx/--ry`).
- The exit animation is scoped as `#app .scene.leaving` so it outranks the per-scene `#sN.active` rules.
- `#fx` (z-index 60, pointer-events none) draws confetti, sparks, emoji and fireworks. `#bgfx` draws the stars and bokeh. Glow sprites are pre-rendered and cached, and palette colors must be 7-character hex.
- Music is a synthesized 3/4 arrangement in Web Audio: chord tables (`CH`), melodies (`HB_MEL`, `THEME_MEL`) and an `ARRANGE` list of sections, run by a lookahead scheduler (`tick`) through generated reverb and echo. Each play gets a fresh session bus, so stopping cuts every note that was scheduled. Music starts on the intro tap, which browsers require as a user gesture. An analyser feeds `--lvl` on `#aurora`, which makes the glow react to the music.
- `.card > .orn` corner ornaments and `section[data-n]` ghost numerals are added by JS. Canvas particle types include `ring` (shockwave) and `balloon`, and fireworks can burst as heart, ring, willow or peony. Inline `onclick` handlers call the functions exported on `window` at the bottom of `app.js`.
- Flight layer (in `app.js`, "Flight" section): `flies` (butterflies; resident ones wander and perch on cards, `temp` ones leave), `planes`, `lanterns`, `warp` (star streaks) and `swarm` (the name written in sparks after the intro tap; any tap or key skips it). `flightFor(n)` decides what flies when a scene opens. Positions advance by `k`, a frame-rate-independent step. All of it is skipped under reduced motion.
- Scene entrances are the shared `fly*` keyframes; `#app.back` switches to the backward pair. The recipient's name appears in `index.html`, in `app.js` strings and in the `writeName('Shreya')` call.
