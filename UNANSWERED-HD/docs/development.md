# HD V6.2 BG development handoff

The branch hd/v6.2-bg starts at a5943d4. It includes the menu and audio work that was still local when the V6.2 adaptation began. The low-poly project is unchanged. All paths below are relative to UNANSWERED-HD.

## Continue working

In an existing clone, run these from the repository root with a clean working tree.

~~~sh
git fetch origin
git switch hd/v6.2-polish
git pull --ff-only
cd UNANSWERED-HD
npm ci
npm test
npm run dev
~~~

Use the address printed by Vite. Open the generated UNANSWERED-HD.html directly for offline testing. Editing the source does not automatically update the standalone file. Before committing gameplay changes, run the following from the HD directory.

~~~sh
npm test
npm run build
node standalone.js
git status --short
~~~

Commit the changed sources, documentation and rebuilt HTML together. Keep node_modules and dist ignored. The bundler expects one JavaScript entry and one stylesheet. If you add large external files or dynamic imports, verify that the standalone build still loads with the network disabled.

## What changed since a5943d4

| Area | Work included and where to edit |
| --- | --- |
| Story and state | src/game.js replaces the earlier 1989 route with the 1988 shift. The three tapes cover October overtime, the August test and the November aftermath and incident. The signature, service key, recovered evidence, charge and final decision affect later actions. |
| Equipment | src/equipment.js builds HTML controls and delegates commands. It covers the radio hold, inspection blocks, shelf, cable sockets, four-note test, report corrections, timeline drag and drop, two audio tracks and S-4 selector. |
| Movement and input | src/main.js handles the frame loop, camera, closest visible hit, transitions and playback. src/motion.js resolves walls and furniture. src/input.js manages pointer lock, keyboard state, journal search and pins. |
| Space | src/room.js and src/wings.js build one locked station with sliding doors (src/partitions.js), a service passage, wired glass, operator desk, archive, VHS cart, service equipment and exit. src/dressing.js and src/workshop.js supply physical details. src/hd.js, src/forest.js and src/optics.js control light, exterior and postprocessing. |
| Interface | index.html, style.css, src/interface.js and src/menu.js provide the Bulgarian menus, settings, field log, map, hints and subtitles. src/relay.png supplies the menu. src/cinema.js stages real-time shots and src/monitor.js renders the desk on the CRT. |
| Sound | src/audio.js synthesizes weather, fan, relay, telephone, controls, steps and tape effects. src/main.js plays MP3 lines and advances captions. Audio, camera and display preferences use local storage when available. |

## Editing the route safely

Read the steps table in src/game.js in order. solve normally advances to the next key, with explicit branches for tapes and endings. When adding a step, update the equipment form, validation, hints and test answers together. A successful action returns an array of dialogue entries, including an empty array for silent actions. A rejected action returns a message. Keep the current shift separate from temporary tape state in play and eject.

**Story spoilers.** The reconstruction misplaces Radev’s warning. The control roll, line log, buffer and independent audio establish cancellation at 23:55 and the actual call at 23:58. Preserve this distinction. Charge falls from 100 to 80, 60 and 40. Remote release uses all 40. Sending uses 25 and leaves 15 for local release. A preview, failed attempt or replay must never spend charge twice.

## Editing the spoken lines

See [recording instructions](recording.md) for individual voice and effects overrides.

Keep numeric IDs in src/lines.js stable because the script uses individual IDs and ranges. An ID maps to a speaker and Bulgarian caption. src/voices.js contains matching Base64 MP3 clips. The optional generator has its own lockfile and is independent of the runtime build.

~~~sh
npm ci --prefix tools/synth --ignore-scripts
node tools/synth/make.mjs --check
~~~

The check compares generated audio with the current bank without writing. After editing text, regenerate with the following command and rebuild the standalone game.

~~~sh
node tools/synth/make.mjs
~~~

**Regeneration replaces the entire voice bank.** Preserve any actor recordings separately before regenerating. Voice presets live in tools/synth/make.mjs. The generator uses eSpeak NG and lamejs. It requires no speech service.

## Verification and next work

- The Node tests cover both signature choices crossed with both endings, state guards, collisions and geometry. See game.test.js, clues.test.js, motion.test.js and rendering.test.js.
- Chrome completed all four routes via tools/smoke.cjs. Run node tools/selector.mjs for the S-4 demonstration. See [the prompt audit](verification.md) for phase results. npm test runs the Node suite only. See [test notes](playtest.md) for the actual scope.
- For a manual regression, try a short radio press, early key pickup, stopping and replaying a tape, a wrong timeline, cancel then reopen the request, an incorrect local dial setting, optional evidence collection and restart.
- First-time completion in 30–35 minutes remains unmeasured. Test with unfamiliar players before tuning hints. Review the synthetic voices and sound balance on headphones. Progress is session-only.
