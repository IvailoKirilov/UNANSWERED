# UNANSWERED HD

Forest Relay 06 · 22 November 1991 · First shift

The last operator left three recordings. A fourth bears tomorrow’s date. Step into the recordings to discover what he did, then decide how to answer the next call.

## Play offline

Extract the ZIP and open **UNANSWERED-HD.html** in a desktop browser with WebGL 2, a keyboard and a mouse with a wheel. Edge was used for testing. Wait for the embedded assets to load, then select **Begin shift** and allow mouse control. Sound starts on this gesture. Start with a low volume. The game uses moving grain, intermittent light changes and radio noise.

After an update, reload a previously opened tab to see the new version. The standalone file includes the renderer, styling and game. No server, login or internet connection is needed. The separate index.html is the development entry point and needs Vite.

## Comparing editions

The separate low-poly project has a shorter, different puzzle sequence. For a fair comparison use the same window size and mouse speed. The HD edition has a larger startup download and uses more graphics memory. Use a current hardware-accelerated browser. The game's legacy video noise appears primarily during cassette playback. On the new radio, scroll over the large dial just above TUNE. The indication appears on the small display above the chassis.

## Graphics

Open Controls & settings at launch or pause with P. High renders up to 2560 × 1440 at up to 1.5 times CSS resolution. Balanced and Performance use 75% and 55% of that width and height respectively. They keep the same meshes, shadows and effects. If the camera feels slow on your GPU, try Balanced first. Hardware acceleration is recommended.

## Controls

| Input | Action |
| --- | --- |
| WASD, Shift, mouse | Walk, hurry, turn and look up or down |
| Left click | Use an object within reach. Click a panel once to inspect, then aim at individual controls |
| Right click or Q | Leave an inspection |
| Wheel over dial | Tune one channel per event. The clock buttons also accept the wheel |
| F held before click | Lift the safety for TEST and RELEASE |
| F plus sustained left press | Transmit while aiming at SEND |
| I | Open or close your inventory and field log. Select evidence or request a contextual hint |
| Esc or P | Pause, adjust sensitivity and volume, resume or restart. Esc in the log closes it |
| Play again | Start a clean shift after escaping |

If pointer lock is denied, move to a screen edge or use arrow keys to turn, use the centre dot for a normal click, then point directly at controls in close-up. Shift moves faster. P pauses and Resume retries mouse capture. Move closer if the dot stays white. The orange ring indicates a target. Progress survives pauses and recordings for this session. Reloading starts over.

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
- src/hd.js loads the material maps and sets up lighting and shadow updates. src/workshop.js builds the furniture and instruments from geometry, including the moving drawer, hands and tuning assembly. src/interface.js updates the log and close-up guides. src/room.js assembles the room, interactions and animation. src/models.js builds custom fittings, the coat, controls and small parts.
- src/editor.js animates the six cuts. src/instruments.js draws the phase monitor and builds the cables. src/forest.js creates the 3D terrain, canopy, tower and the view in the final tape.
- src/audio.js synthesizes filtered rain, wind, hum, calls, feedback tones and interference through Web Audio. Dialogue is subtitled. No voice files are required.
- Original procedural geometry and canvas displays are combined with external CC0 assets. [Model and texture credits](docs/assets.md). Three.js 0.180.0 provides WebGL rendering and raycasting under the included MIT license. Vite 7.2.2 builds plain HTML, CSS and JavaScript ES modules.
- OpenAI Codex assisted with the concept implementation, code, procedural assets, puzzle design, documentation and testing. Playwright Core with Edge was used externally for browser checks and Prettier for formatting. Neither is required to run the project.

## Playtest

[HD timing and test notes](docs/playtest.md). The completion screen displays the duration of the shift, including log reading and excluding pauses.

## School submission · 4 January 2027

[DOM events and demo](docs/dom-events.md) · [Puzzle solutions and state](docs/puzzles.md) · [Assignment checklist](docs/checklist.md)
