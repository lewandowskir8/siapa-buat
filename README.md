# Siapa Buat? — Janji Gelap

A browser-based Malaysian detective mystery set in fictional Pekan Seri Bayang, 1994. Drive or walk around the town and interrogate five suspects. Collect evidence, challenge false statements, and prepare a supported case report.

## Play

GitHub Pages serves this project's root. For local development:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000 in a WebGL-capable browser. No account, server, or API key needed. Local storage persists progress in the same browser.

Desktop: WASD or arrows, mouse/drag to look, Shift sprint, E interact, F torch, Tab notebook, M map, Escape pause. Mobile: joystick, swipe to look, E, torch, LARI, map and notebook.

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

One authored case. No procedural generator or future cases yet. Interiors and NPCs combine procedural geometry with CC0 meshes documented in ASSETS.md. Scripted text interrogation, no voice acting. Document inspection is text based. Performance on phones has not been benchmarked. GitHub Pages setup is independent of the game source.

The case and characters are fictional. The story is not a reconstruction of any real crime.

## 0.2 town and driving

The playable area spans about 614 by 480 metres. The three east–west roads are connected at the west, centre and east. Run `node tests/world.test.cjs` to check reachability, road clearance and car interactions alongside the case tests.

Walk up to the red sedan outside the station and press E. W accelerates, S brakes then reverses, A/D steer, Space brakes and E exits at a stop. On touch, use the stick and hold BREK to stop. The small map rotates with the camera. M opens the north-up map. Its destination arrow points directly at the location, so use the map to choose turns. Existing saves reopen by the station on first migration and retain case progress. Later saves also remember the car, whether you were driving and your selected destination.

Only case buildings are enterable. Surrounding terraces are scenery. There is no simulated traffic or voice acting.

## 0.3 guided investigation

Tap the gold objective button or press G to travel to a stop, face the clue once inside, inspect it at close range, or open the final accusation after five leads. Driving and witness interviews remain available. Custom map pins override guidance until arrival. Returning players keep collected IDs and notes, but the story and final document have changed. Choose a new investigation for the full revised story.

Run `node tests/guide.test.cjs` for the simulated touch route and ending. The older report evaluator remains for historical tests only.
