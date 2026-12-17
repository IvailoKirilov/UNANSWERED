# UNANSWERED · Low-poly playtest

## Method and measured time

Two complete runs in desktop Edge, using Playwright as the keyboard and mouse interface. I chose movements and interactions from screenshots. The inputs were normal WASD movement, relative mouse motion, primary clicks, wheel ticks, Q, F and sustained presses. No camera setters, camera coordinates from game state, teleportation, time acceleration, puzzle skips or developer access to the game state were used. Tape transitions repositioned the character as part of normal gameplay.

| Build | Start to escape | Notes |
| --- | --- | --- |
| Original offline game | 4 min 04 s | External wall clock, including observation and a brief control retry. |
| Upgraded low-poly build | 2 min 35 s | Completion screen timer. The same route was now familiar and I entered longer sequences of inputs between observations. |

Both runs opened the drawer, played all three tapes in order, operated the receiver and relay bus, recovered the archive cassette, obtained the key, linked the detour, dispatched the crew and opened the exit. A final visual pass checked directory, receiver and map legibility after the second run. The offline log and restart were tested separately.

**Interpretation.** I knew the solutions before starting. Neither run measures how long a new player needs to discover clues. The difference between runs cannot be attributed to the art changes. The route is short with prior knowledge. The original 15–25 minute first-play goal remains unverified. For a useful follow-up, time several first-time players without the walkthrough, recording hints used and where they stall. The ending now measures time in play including field-log reading and excluding pauses.

## Clue assessment · spoilers

| Step | Finding and revision |
| --- | --- |
| Drawer and training | The opening instruction gives a clear first action. The drawer now moves the player back when opened at point-blank range. The sheet prompt matches the induction tape. |
| Tuning | One below H is fair, but the old display said LOCKDOWN even after tuning. The display texture now updates when the selected channel changes. |
| Breaker sequence | Crest, evergreen and headquarters uniquely match the available names. Their physical order differs from the solution. A fitted bridge, live display and individual indicator lamps make success visible. |
| Carbon copy and field signal | The important deduction is to match LAKE to the directory. The old strip was nearly illegible. The enlarged board is readable from the radio and can still be clicked to save the frequencies. |
| Pulse archive | The sound and transcript agree. Four lamps track input. The readable transcript makes this an easy memory task and keeps it accessible with sound off. |
| Incident and clock | The stopped hands are legible, with a matching log entry. The clock mostly tests observation. Attempting to dispatch as Martin now explains why he hesitates. |
| Route and dispatch | MILL depends on LAKE, which leaves one safe path. Brighter links and lit selections separate the routes from the printed contours. Recalling the rescue channel from the first tape ties the final call to induction. |

## Art direction

Procedural low-poly geometry, with faceted housings, controls, tape reels, a curved CRT, desk microphone and coil, pivoted lamp, clock bezel, breaker handles, fan, hanging coat, window slats and layered exterior trees. A fixed moonlight shadow map and contact shading complement the warm lamp and screen glow. The models use small generated textures, vertex colours and local pivots. Static trim is batched per parent in src/models.js, preserving separate moving controls and their interaction IDs.

