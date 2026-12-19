# Station 04 shift tests

## Current three-tape route

All 16 automated tests passed. The game logic tests cover progression from a fresh shift through both endings. They exercise game actions directly and do not measure player time or physical targeting.

In Edge, I used keyboard and mouse controls in the standalone build through the first recording and lockdown during development. After revising the wiring, adding active radio replies and rebuilding, I checked the opening, welcome sheet, map and terminal again. A full blind run of this revision is still needed to check the 15–25 minute target and late-game clue clarity.

## Archived four-tape runs

The timings below apply only to the earlier route.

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

## Desktop HD playthrough

The offline HTML at revision 37f717b was played from Begin shift to ESCAPED in Edge at 720 × 450 on Performance. Playwright supplied ordinary keyboard and relative mouse input. All four recordings, both tape edits, both archive sequences, the clock, bypass, dispatch and exit were completed without changing the camera, game state or simulation clock. The timer read 6m 53s. This was a known-solution run including pauses between inputs, not a blind playtest.

Switching from G to H after LISTEN incorrectly kept the live call active and allowed STATIC on H. After the fix, changing channels drops the call. Return to G and listen again before responding. Automated route checks cover this case, denial and retry, final dispatch, the stopped recording and the original dates of evidence. A second browser check of the rebuilt HTML verified the opening route into VHS I, the live Appointment and recorded Training dates, pointer lock after closing the log and restart.

## Interconnected evidence revision

The new route ran to ESCAPED in Edge using the local standalone build at 720 × 450 on Performance. Playwright sent ordinary movement, relative mouse, wheel and keyboard inputs. The run used known answers and previously recorded input sequences for familiar equipment. It changed no camera transforms, game state or simulation time. It included an incorrect lamp test and reset, tuning away from the rescue channel, a wrong submission after dispatch, correction and escape. The shift clock read 5m 48s. This is a regression check, not a blind duration measurement. Some UI and log changes followed that run.

The target is 15–25 minutes for a new player. No blind timing has been collected. For a useful test, avoid the solution guide, leave the shift running while reading evidence, and record the completion time and which hints were used. Note any point where the player understands the intended action but cannot find the physical target. Separate those delays from deduction time.

The test suite checks all 64 relay selections per starting state, all 720 survey permutations, all three-cut submissions, archive inversion, safety and progression. The game uses no forced waiting period to reach the intended duration.

## HD clue review, 19 December 2026

A returning tester completed all four recordings, dispatched rescue, submitted evidence and reached ESCAPED in offline Edge with fresh mouse and keyboard input. No walkthrough, saved inputs, hint requests or camera shortcuts were used in the run. The tester already knew the game. This is a usability check, not a first-time pacing measurement.

Two segments took approximately 12m 41s and 6m 52s including browser automation overhead and review pauses. A long interruption between segments made the old completion timer unusable. The revised timer includes log reading, excludes paused and hidden time, ignores frame gaps of five seconds or more and stops accumulating after two minutes without input.

The induction guide, survey map naming, isolation confirmation, field kit and clock wording changed after this run. The offline rebuild was checked separately for station layout, log filtering, closing the log and inspecting unrelated equipment. First-time completion time remains unverified.
