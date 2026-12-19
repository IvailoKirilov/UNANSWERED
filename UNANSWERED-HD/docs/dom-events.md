# DOM events and defense guide

All registrations use native addEventListener in src/input.js, inside bind(game). There are **16 distinct event types** counting click once across all targets.

| Category | Event | What to demonstrate |
| --- | --- | --- |
| Keyboard | keydown | Hold W and D. The Set stores physical event.code values. Auto-repeat is ignored. I toggles the log and Q leaves a panel. |
| Keyboard | keyup | Release W while still holding D. Only D remains. Releasing F aborts a transmission. |
| Mouse | mousemove | Move the mouse to turn. Inspect the radio and repeat. Relative movement now moves a dot over the equipment. |
| Mouse | click | Start a shift, select a log entry or restart. |
| Mouse | contextmenu | Right-click in close-up. preventDefault suppresses the browser menu while back() restores the room view. |
| Pointer | pointerdown | Use an item immediately on press, or hold the primary button over SEND with F held on the linked channel. event.button filters other buttons. |
| Pointer | pointerup | Release early to cancel. Listening on window also catches releases outside the canvas. |
| Pointer | pointercancel | Browser interruption clears keys and transmission. To simulate during a hold, run document.querySelector('canvas').dispatchEvent(new PointerEvent('pointercancel')) in a timed console callback. |
| Wheel | wheel | Point at TUNE and scroll both ways. Math.sign(deltaY) selects direction. passive false permits preventDefault during inspection. |
| Form | input | Drag the sliders in settings. Each step reads event.target.value and updates sensitivity or gain immediately. |
| Form | change | Release the volume slider after moving it. The committed value triggers one sample tone. Selecting a rendering preset calls game.resize() and resizes the colour, depth and effect buffers. |
| Window | blur | Switch windows while moving. The game pauses and clears held inputs. |
| Window | resize | Resize the browser. The camera aspect, projection and canvas size follow the viewport. |
| Pointer lock | pointerlockchange | Start and press Esc. Loss of lock pauses except while intentionally reading the log. |
| Pointer lock | pointerlockerror | In a browser that blocks pointer lock, show edge turning. A rejected request promise is handled too. |
| Dialog | cancel | Press Esc in the field log. Default dismissal is prevented so the same close and input recovery path runs as for I. |

## One click through nested elements

Open the log with I. In developer tools place breakpoints inside the three click handlers in bind(game). Click the **text** of Appointment.

1. The path descends through dialog#log → div.binder → aside → div#items → button → span. The dialog listener registered with true runs in capture before the target, playing a click tone. event.target is the span and event.currentTarget is the dialog. Inspect event.eventPhase, which is 1 here.
2. The event reaches the span, then bubbles back through the button to #items. At this listener eventPhase is 3. The target stays the span while currentTarget is now #items. Clicking button padding instead makes the button the target.
3. The #items listener uses target.closest('button[data-name]') to find the evidence button, loops over currentTarget.children to mark the selection, and reads the matching state.logs entry. This is delegation. The log recreates its buttons on every opening, so one stable parent listener serves future items too.
4. stopPropagation stops the return trip before the dialog's bubbling reset handler. It cannot undo capture. Click blank dialog space to see the reset run. For a live experiment, temporarily comment out stopPropagation and observe the highlight immediately disappear after selection. Restore the line.

preventDefault cancels a browser action. It does not stop the event travelling. stopPropagation stops further travel without cancelling a default action.

## How DOM input reaches the room

Three.js meshes are JavaScript objects inside one canvas. They are not separate DOM elements. In main.js, target() sends a ray through the centre dot or the close-up cursor. The nearest visible surface wins even if it is scenery. It walks the mesh parents for userData.id and userData.panel. A closed locker therefore blocks its contents. Normal reach is 2.55 m. Inspection confines actions to the selected panel.

- The breaker and clock require keydown for F **before** click. use() samples keys.has('KeyF') and passes safe to act(). keyup removes permission.
- The receiver combines mousemove, wheel and pointerdown. LISTEN reads the current channel. Clicking first gives different feedback.
- Dispatch combines keydown, pointerdown and elapsed frame time. Leaving SEND, pointerup, pointercancel, opening the log or releasing F cancels progress. The two-second check is in hud() in main.js. An ordinary click cannot dispatch.
- walk(dt) normalizes the WASD vector, rotates by yaw and multiplies by speed and elapsed seconds. Diagonal movement has the same speed. The frame step is capped at 100 ms after stalls. Resolve circle contact against rectangles in substeps to slide along furniture. Pitch is limited to avoid flipping. Mouse deltas already represent distance travelled and are not multiplied by dt.

## Small change for the defense

In src/game.js change bursts[4] from '.--.' to '-..-' and reload the development build. The audio, written clue and validator all read this same constant. Run npm test, demonstrate the altered archive sequence, then revert. For a faster demo, change the speed multiplier in walk from 1.88 to 1.6 and compare movement.

## Comparing evidence

Open a log entry, press Pin note, and open another. The first entry appears below the second. In src/input.js the pin button calls stopPropagation() so the dialog’s bubble handler cannot immediately clear the selected entry. Its capture listener has already run. The Set stores record titles and compare() gets the current text from shared state. Close and reopen the log to see that pins persist.

Request hint and Show solution are two deliberate clicks on the same button. The first uses the current objective and the second reads solution() from src/game.js. Opening the log again resets the button. Neither click changes puzzle state.

## Dialogue and dispatch

In src/input.js, KeyE and the primary pointer button call game.press(). In src/main.js, press() checks the dialogue first. A press advances one caption and returns immediately, so that same press cannot touch a button behind the caption. Demonstrate it with the welcome letter.

During Viktor’s first two recordings, SEND replies once on the selected channel. In the present, a dispatch requires F plus a sustained press. Releasing either control, aiming off SEND, pausing or opening the log cancels the hold. After dispatch, one final press answers Elena.

## HD field log and timekeeping

In src/input.js the search field uses the native input event. Open the field log and type a title fragment or file number. The handler reads event.currentTarget.value and hides nonmatching buttons without changing their original file numbers or the delegated click listener. Type the letter i while searching to demonstrate why the window keydown listener checks event.target before applying the log shortcut. Click Close to return to the room.

The visibilitychange listener pauses a hidden tab. A key, pointer movement, pointer press or wheel event updates the last activity timestamp. The frame loop in src/main.js uses it to stop counting long idle periods without changing puzzle state.
