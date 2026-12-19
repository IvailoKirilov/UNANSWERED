# UNANSWERED HD

Forest Relay 04 · 17 November 1989 · First shift

Viktor left three unregistered tapes in Station Four. Play his shifts, recover the original incident report and decide how to answer a new call from a closed facility.

The first visit is designed for 15–25 minutes. This revised route has no measured first-time average. Dialogue uses English subtitles with radio and phone effects. Use E or click to advance a line. To speak when the duty strip asks for a reply, aim at SEND on the radio. A single press replies locally. The F safety and a two-second hold send a dispatch outside the company.

## Play offline

Extract the ZIP and open **UNANSWERED-HD.html** in a desktop browser with WebGL 2, a keyboard and a mouse. Edge was used for testing. Wait for the embedded assets to load, then select **Begin shift** and allow mouse control. Sound starts on this gesture. Start with a low volume. The game uses moving grain, intermittent light changes and radio noise.

After an update, reload a previously opened tab to see the new version. The standalone file includes the renderer, styling and game. No server, login or internet connection is needed. The separate index.html is the development entry point and needs Vite.

## Comparing editions

The separate low-poly project has a shorter, different puzzle sequence. For a fair comparison use the same window size and mouse speed. The HD edition has a larger startup download and uses more graphics memory. Use a current hardware-accelerated browser. The game's legacy video noise appears primarily during cassette playback. On the new radio, scroll over the large dial just above TUNE. The indication appears on the small display above the chassis.

## Investigating the calls

The duty strip names your current task. Read the field log with I. Pin a record, then open a second one to compare them on the same page. Pinned records stay in your log across tapes. Open the pinned record again to unpin it. Request hint gives a lead. Show solution is a separate, optional action.

Panel functions change as control passes between operators. Read the lit legend and watch which contacts respond. On the editor, two cuts swap in sorting mode. In marking mode, select a voice to review it and select it again to remove the mark. JOIN tests the current selection. Errors never consume a tape.

## Graphics

Open Controls & settings at launch or pause with P. High renders up to 2560 × 1440 at up to 1.5 times CSS resolution. Balanced and Performance use 75% and 55% of that width and height respectively. Both retain the meshes and shadows and disable multisample anti-aliasing. Set Head motion to zero for a steady camera. Vertical field of view ranges from 56° to 80° and defaults to 64°. If the camera feels slow on your GPU, try Balanced first. Hardware acceleration is recommended.

## Controls

| Input | Action |
| --- | --- |
| WASD, Shift, mouse | Walk, hurry, turn and look up or down |
| Space | Hold while moving for a slower walk |
| E or left click | Use an object within reach. Click a panel once to inspect, then aim at individual controls |
| Right click or Q | Leave an inspection |
| Wheel or [ and ] over a dial | Tune in either direction. Click or press E to advance one step |
| F held before click | Lift the safety for TEST and RELEASE |
| F plus sustained left press | Transmit while aiming at SEND |
| I | Open or close your inventory and field log. Select evidence and use Pin note to compare records, or request a hint. Show solution reveals the current step |
| Esc or P | Pause, adjust sensitivity and volume, resume or restart. Esc in the log closes it |
| Play again | Start a clean shift after escaping |

If pointer lock is denied, move to a screen edge or use arrow keys to turn, then point the dot at the object or control you want to use. Shift moves faster. P pauses and Resume retries mouse capture. Move closer if the dot stays white. The orange ring indicates a target. Progress survives pauses and recordings for this session. Reloading starts over.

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
- src/lettering.js draws signs, paper tags and painted text into a shared texture. src/rendering.js combines fixed parts and indexes identical vertices. rendering.test.js checks that geometry and interaction targets survive these steps.
- src/motion.js resolves movement around furniture. src/weather.js draws rain, drifting particles and dust released by opening the drawer and locker.
- src/game.js contains the shared state factory, objectives, hints and action rules. game.test.js exercises these without a browser.
- src/hd.js loads the material maps and sets up lighting and shadow updates. src/workshop.js builds the furniture and instruments from geometry, including the moving drawer, hands and tuning assembly. src/interface.js updates the log and close-up guides. src/room.js assembles the room, interactions and animation. src/models.js builds custom fittings, the coat, controls and small parts.
- src/editor.js animates the six cuts. src/instruments.js draws the phase monitor and builds the cables. src/forest.js creates the 3D terrain, canopy, tower and the view in the final tape.
- src/audio.js synthesizes filtered rain, wind, hum, calls, feedback tones and interference through Web Audio. Dialogue is subtitled. No voice files are required.
- Original procedural geometry and canvas displays are combined with external CC0 assets. [Model and texture credits](docs/assets.md). Three.js 0.180.0 provides WebGL rendering and raycasting under the included MIT license. Vite 7.2.2 builds plain HTML, CSS and JavaScript ES modules.
- OpenAI Codex assisted with the concept implementation, code, procedural assets, puzzle design, documentation and testing. Playwright Core with Edge was used externally for browser checks and Prettier for formatting. Neither is required to run the project.

## Playtest

[HD timing and test notes](docs/playtest.md). The completion screen displays the duration of the shift, including field log reading and excluding pauses and extended inactivity.

## School submission · 4 January 2027

[DOM events and demo](docs/dom-events.md) · [Puzzle solutions and state](docs/puzzles.md) · [Assignment checklist](docs/checklist.md)
