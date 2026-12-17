# DOM events and defense guide

All registrations use native addEventListener in src/input.js, inside bind(game). Line references below refer to the formatted source, not the compiled offline HTML. There are **16 distinct event types** counting click once across all targets.

| Category | Event and line | What to demonstrate |
| --- | --- | --- |
| Keyboard | keydown 131 | Hold W and D. The Set stores physical event.code values. Auto-repeat is ignored. I toggles the log and Q leaves a panel. |
| Keyboard | keyup 145 | Release W while still holding D. Only D remains. Releasing F aborts a transmission. |
| Mouse | mousemove 150 | Move the mouse to turn. Inspect the radio and repeat. Relative movement now moves a dot over the equipment. |
| Mouse | click 51–52, 93–125, 168 | Start a shift, use the desk, select a log entry or restart. The canvas click calls game.use(). |
| Mouse | contextmenu 171 | Right-click in close-up. preventDefault suppresses the browser menu while back() restores the room view. |
| Pointer | pointerdown 159 | Press the primary button over SEND with F held on the linked channel. event.button filters other buttons. |
| Pointer | pointerup 164 | Release early to cancel. Listening on window also catches releases outside the canvas. |
| Pointer | pointercancel 167 | Browser interruption clears keys and transmission. To simulate during a hold, run document.querySelector('canvas').dispatchEvent(new PointerEvent('pointercancel')) in a timed console callback. |
| Wheel | wheel 175 | Point at TUNE and scroll both ways. Math.sign(deltaY) selects direction. passive false permits preventDefault during inspection. |
| Form | input 53–54 | Drag the sliders in settings. Each step reads event.target.value and updates sensitivity or gain immediately. |
| Form | change 55, 184 | Release the volume slider after moving it. The committed value triggers one sample tone. Selecting a rendering preset calls game.resize() and resizes the colour, depth and effect buffers. |
| Window | blur 65 | Switch windows while moving. The game pauses and clears held inputs. |
| Window | resize 66 | Resize the browser. The camera aspect, projection and canvas size follow the viewport. |
| Pointer lock | pointerlockchange 57 | Start and press Esc. Loss of lock pauses except while intentionally reading the log. |
| Pointer lock | pointerlockerror 56 | In a browser that blocks pointer lock, show edge turning. A rejected request promise is handled too. |
| Dialog | cancel 94 | Press Esc in the field log. Default dismissal is prevented so the same close and input recovery path runs as for I. |

## One click through nested elements

Open the log with I. In developer tools place breakpoints inside the three click handlers starting at lines 105, 113 and 125. Click the **text** of Appointment.

1. The path descends through dialog#log → div.binder → aside → div#items → button → span. The dialog listener registered with true runs in capture before the target, playing a click tone. event.target is the span and event.currentTarget is the dialog. Inspect event.eventPhase, which is 1 here.
2. The event reaches the span, then bubbles back through the button to #items. At this listener eventPhase is 3. The target stays the span while currentTarget is now #items. Clicking button padding instead makes the button the target.
3. The #items listener uses target.closest('button[data-name]') to find the evidence button, loops over currentTarget.children to mark the selection, and reads the matching state.logs entry. This is delegation. The log recreates its buttons on every opening, so one stable parent listener serves future items too.
4. stopPropagation stops the return trip before the dialog's bubbling reset handler. It cannot undo capture. Click blank dialog space to see the reset run. For a live experiment, temporarily comment out stopPropagation and observe the highlight immediately disappear after selection. Restore the line.

preventDefault cancels a browser action. It does not stop the event travelling. stopPropagation stops further travel without cancelling a default action.

## How DOM input reaches the room

Three.js meshes are JavaScript objects inside one canvas. They are not separate DOM elements. In main.js, target() sends a ray through the centre dot or the close-up cursor. The nearest visible surface wins even if it is scenery. It walks the mesh parents for userData.id and userData.panel. A closed locker therefore blocks its contents. Normal reach is 2.55 m. Inspection confines actions to the selected panel.

- The breaker and clock require keydown for F **before** click. use() samples keys.has('KeyF') and passes safe to act(). keyup removes permission.
- The receiver combines mousemove, wheel and click. LISTEN reads the current channel. Clicking first gives different feedback.
- Dispatch combines keydown, pointerdown and elapsed frame time. Leaving SEND, pointerup, pointercancel, opening the log or releasing F cancels progress. The two-second check is in hud() in main.js. An ordinary click cannot dispatch.
- walk(dt) normalizes the WASD vector, rotates by yaw and multiplies by speed and elapsed seconds. Diagonal movement has the same speed. The frame step is capped at 60 ms after stalls. Resolve circle contact against rectangles in substeps to slide along furniture. Pitch is limited to avoid flipping. Mouse deltas already represent distance travelled and are not multiplied by dt.

## Small change for the defense

In src/game.js change bursts[4] from '.--.' to '-..-' and reload the development build. The audio, written clue and validator all read this same constant. Run npm test, demonstrate the altered archive sequence, then revert. For a faster demo, change the speed multiplier in walk from 2.08 to 1.6 and compare movement.
