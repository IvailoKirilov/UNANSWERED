# HD shift tests

I completed two four-tape runs in headless Edge at 840 × 540. Playwright sent keyboard, relative mouse, wheel and click inputs selected using screenshots. The tests used the offline standalone file. No direct camera changes, puzzle skips or state edits were used.

| Build | Shift timer | Observations |
|---|---|---|
| First four-tape version | 6m 38s | Closed the field log and finished the archive, clock, bypass and rescue. The scope tasks were too similar. |
| Revised puzzle route | 6m 02s | Both six-cut edits worked, the third tape needed opposing waves, and the final scope used the bypass and call time. Filing the live call as static allowed a retry. Listening again and holding F + SEND led to ESCAPED. |

Both runs used known solutions. Timing includes time spent inspecting screenshots and issuing inputs. The second test reused familiar movements and earlier combinations. The 15–25 minute first-play goal still needs independent blind timing. The game has no forced wait to reach a target duration.

After the second run I stood VHS II upright to give it a larger visible target, reduced the editor footprint and added directional audio. A separate offline 1600 × 940 check covered the startup view, field log, pause and restart.

## Clue review

The line survey requires a map visit or a good memory. The field log preserves all three voices. The wave monitor gives separate rate and phase feedback until the rescue reference disappears. The two archive streams and the overlapping clock offsets are the most demanding parts to track mentally. Use I to reread the reports. The hint follows the current objective.

Run npm test for success, incorrect attempts, safety and all 720 permutations of the survey editor. These tests run against game state and do not measure player comprehension.

## Graphics pass

The standalone build loaded offline in Edge at 1600 × 940. The High preset used the full viewport. Switching to Balanced produced a 1200-pixel-wide drawing buffer. Pointer lock, turning, the coat pickup, the transceiver close-up, the log and restart worked. The three logic tests passed again. The earlier complete route timings predate the renderer changes. The test browser used software WebGL and does not predict performance on a gaming GPU.

## Station and menu revision

In Edge at 840 × 540, mouse and keyboard input was used to search the coat, open Vale’s new drawer, take the first tape, enter Induction and tune to C. The radio scale, needle and guide tracked the channel together. The clock, patch bay, phase monitor and route board were inspected in the recording. The clock guide was then clarified and additional hardware and survey graphics added. This was a targeted check. The earlier complete playthrough times refer to previous builds.

## HD model and rendering revision

A headless Chrome run at 960 × 540 reached ESCAPED through all four recordings, the override, the rescue circuit and the timed transmission. The extended route also tried the locked drawer, early exit, eight incorrect archive pulses, filing the live call and releasing SEND early. The operator could recover and finish in each case.

The temporary test build exposed the scene to locate targets and verify hits. It advanced the simulation clock in fixed steps, used keyboard and pointer events for movement and actions, and rendered selected checkpoints. It used the known solutions with no inventory edits, teleporting or puzzle skips. This test checks progression and targeting. It cannot measure real-time play duration or how easily a new player understands the clues.

At the starting desk view on High, the scene pass went from 464 to 298 draw calls. The renderer reported 156 textures before and 52 after. Detailed bevels and combined meshes increased submitted triangles from about 254,000 to 279,000 here. These counts exclude post-processing draws. Short frame-time samples varied across runs, so they do not establish an FPS improvement on other hardware.
