# Siapa Buat? — Janji Gelap

A browser-based Malaysian detective mystery set in fictional Pekan Seri Bayang, 1994. Explore the town and interrogate five suspects. Collect evidence, challenge false statements, and prepare a supported case report.

## Play

GitHub Pages serves this project's root. For local development:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000 in a WebGL-capable browser. No account, server, or API key needed. Local storage persists progress in the same browser.

Desktop: WASD or arrows, mouse/drag to look, Shift sprint, E interact, F torch, Tab notebook, M map, Escape pause. Mobile: joystick, swipe to look, E, torch, RUN, map and notebook.

## Project

- `index.html` and `style.css`: interface
- `src/world.js`: 3D world, buildings, instancing, collision and targets
- `src/controls.js`: movement, camera, touch and input
- `src/mystery.js`: evidence, dialogue validation, scoring, logical constraints
- `src/ui.js`: panels, notebook, grid, map and report
- `src/save.js`: local save and preferences
- `src/audio.js`: soundtrack, ambience and sound effects
- `src/main.js`: game lifecycle
- `cases/case-001.json`: data for the fictional case (spoilers)
- `tests/case.test.cjs`: consistency tests

The engine uses Three.js r160 under the MIT license (see vendor/LICENSE). Music and effects are originally generated for this project using Sound and compressed for browser use.

## Validation

Run `node tests/case.test.cjs`. Run `node --check` for each JavaScript file.

## First release limitations

One authored case. No procedural generator or future cases yet. Interiors and NPCs use lightweight procedural models. Scripted text interrogation, no voice acting. Document inspection is text based. Performance on phones has not been benchmarked. GitHub Pages setup is independent of the game source.

The case and characters are fictional. The story is not a reconstruction of any real crime.
