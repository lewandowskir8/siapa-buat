# Siapa Buat? development instructions

- Preserve the standalone static GitHub Pages architecture. Do not place source in Lepak Lah.
- Read the specific edited modules and the related section in GAME_DESIGN.md. Avoid loading vendor/three.min.js, audio assets or the entire case unless necessary.
- For new investigations, keep original fictional characters and clues; never reconstruct real crimes.
- Keep case data in cases/*.json. All clue IDs, suspect IDs and locations are unique and linked. Validate exactly one solution with tests/case.test.cjs.
- Do not expose undiscovered evidence in the UI. Preserve old saves or explicitly migrate version.
- Use browser-native APIs, no paid services, no network dependency for play. Three.js is vendored and licensed.
- Avoid duplicate render loops. Reuse primitives, instancing and low-poly assets. Prefer compressed audio.
- Test syntax with node --check src/*.js (run separately per file); run node tests/case.test.cjs. Test keyboard/pointer, touch, collision, clue and interrogation flow, notebook, accusation, save/resume in a browser when available.
- Keep the changelog honest. Verify GitHub Pages before changing the Lepak Lah link.
