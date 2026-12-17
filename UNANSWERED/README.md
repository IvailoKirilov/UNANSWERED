# UNANSWERED

Forest Relay 06 · 22 November 1991 · First shift

The last operator left three recordings. Walk into each of them, discover what he did, and decide how to answer the next call.

## Play offline

Extract the ZIP and open **UNANSWERED.html** in a desktop browser with WebGL 2, a keyboard and a mouse with a wheel. Edge was used for testing. Select **Begin shift** and allow mouse control. Sound starts on this gesture. Start with a low volume. The game uses moving grain, intermittent light changes and radio noise.

After an update, reload a previously opened tab to see the new version. The standalone file includes the renderer, styling and game. No server, login or internet connection is needed. The separate index.html is the development entry point and needs Vite.

## Controls

| Input | Action |
| --- | --- |
| WASD, mouse | Walk, turn and look up or down |
| Left click | Use an object within reach. Click a panel once to inspect, then aim at individual controls |
| Right click or Q | Leave an inspection |
| Wheel over dial | Tune one channel per event. The clock buttons also accept the wheel |
| F held before click | Lift the safety for TEST and RELEASE |
| F plus sustained left press | Transmit while aiming at SEND |
| I | Open or close your inventory and field log. Select evidence or request a contextual hint |
| Esc or P | Pause, adjust sensitivity and volume, resume or restart. Esc in the log closes it |
| Play again | Start a clean shift after escaping |

If pointer lock is denied, drag to turn, use the centre dot for a normal click, then point directly at controls in close-up. P pauses. Move closer if the dot stays white. The orange ring indicates a target. Progress survives pauses and recordings for this session. Reloading starts over.

## Develop

Use Node.js 22.12+ or 24 and npm. In the extracted project folder run the following in a terminal.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. Stop with Ctrl+C. To test, compile and regenerate the offline copy after edits, run

```sh
npm test
npm run build
node standalone.js
```

The Vite chunk-size advisory is expected because the renderer ships in one bundle. Use npm run preview to serve dist locally. Installed packages and dist are reproducible and omitted from the ZIP.

## Code map and resources

- src/input.js registers browser listeners. Start here for the defense.
- src/main.js owns the camera, frame loop, collision response, inspection, raycasting, transitions and display.
- src/game.js contains the shared state factory, objectives, hints and action rules. game.test.js exercises these without a browser.
- src/models.js adds detailed low-poly props and batches fixed parts per instrument. src/room.js builds the room, interactable groups, labels, light and animation. To replace a prop with a Blender GLB, retain its group, local pivot, userData.id or userData.panel and collider. Attach the imported scene in place of its visual children. Keep moving parts separate and update references used in animate. Model units are metres. A future external GLB will need packaging for offline use.
- src/audio.js synthesizes filtered rain, wind, hum, calls, feedback tones and interference through Web Audio. Dialogue is subtitled. No voice files are required.
- Original procedural geometry, canvas textures and system fonts. No downloaded game assets. Three.js 0.180.0 provides WebGL rendering and raycasting under the included MIT license. Vite 7.2.2 builds plain HTML, CSS and JavaScript ES modules.
- OpenAI Codex assisted with the concept implementation, code, procedural assets, puzzle design, documentation and testing. Playwright Core with Edge was used externally for browser checks and Prettier for formatting. Neither is required to run the project.

## Playtest

[Timed runs, clue assessment and fixes](docs/playtest.md). The completion screen displays the duration of the shift, including log reading and excluding pauses.

## School submission · 4 January 2027

[DOM events and demo](docs/dom-events.md) · [Puzzle solutions and state](docs/puzzles.md) · [Assignment checklist](docs/checklist.md)
