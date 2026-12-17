# Solution guide · spoilers

Face the rainy window for orientation. The desk is ahead, relay panel and clock on the left, route board on the right, and storage and exit behind you. Right-click or press Q to leave any panel. The field log opens with I. Collected items are used automatically at the correct socket or player.

| Stage entering | What to do | Result |
| --- | --- | --- |
| 0 | Open the desk drawer below the lamp. Aim down into it and take tape I. | The deck accepts Induction. |
| 1 | Click the CRT. As Martin in 1989, read the desk sheet. One channel below H is **G**. Inspect the radio, scroll over TUNE and click LISTEN. Leave the radio and hold F while clicking TEST at the emergency bus. | Elena’s mnemonic and rescue channel are copied into the log. Playback returns automatically. |
| 2 | Get the fuse from the top compartment of the green locker. Click the round fuse socket at the bus. Match crest, evergreen and headquarters to **RIDGE → PINE → BASE**. Flip those three switches in order. Hold F and click TEST. | The bus goes live. Repeating a selected switch clears the attempt. A wrong test trips the switches. |
| 3 | Take the second cassette from the middle shelf of the supply locker. | The interlock releases Overtime. |
| 4 | Play the tape. Read the supervisor’s order at the lamp. Mark **LAKE** on the map and click SIGN. | Martin certifies a site he never visited. His carbon copy identifies the affected line and MILL spur. |
| 5 | Read the strip above the radio. LAKE corresponds to **E**. Tune there and click LISTEN. | A short and long signal is recorded as sound and text. |
| 6 | Inspect the pulse archive by the exit. Enter **short, long, long, short**. Wait for the shutter to rise and click the cassette inside the close-up. | A wrong four-pulse attempt clears. A match releases Dead air. |
| 7 | Play tape III. Tune to **E** again, listen, then click STATIC. Walk to the stopped clock and click it. | The previous operator’s decision is fixed. The log preserves the fault time and his hiding place. |
| 8 | Inspect the clock in the present. Set **02:35** with two HOUR presses and seven MIN presses from noon. Hold F and click RELEASE. | The key goes into inventory. |
| 9 | Fit the key at the bottom left of the board. Follow the drawn lines from **PINE → HILL → FIRE → BASE**, avoiding LAKE and its dependent spur. Click LINK. | The rescue channel becomes available. A repeated node or failed link clears the path. |
| 10 | Tune to **G** from the first tape and LISTEN. STATIC recreates the denial loop and requires listening again. To break it, hold F first, then hold the left button over SEND until the transmission completes. | Dispatch confirms recovery and releases the exit. |
| 11 | Leave the radio and click the steel door. | Door animation, escape confirmation and Play again. |

## State model

newGame() creates one object. stage records the present-day milestone, while past is 0 for live play or 1–3 during the corresponding tape. tape() accepts only stages 1, 4 and 7. The historical branch of act() limits actions during playback. finish() writes the historical note, increments stage and returns to the present. Each recording resets the receiver to A.

The drawer, cabinet and archive flags represent physical access. fuse and key record possession, while test represents the installed fuse. sequence, knocks and path store ordered attempts. trained, memo, span, heard and buried track actions in the recordings. armed records a live rescue call. Inventory and transcripts live in logs. The 3D equipment reads this same object each frame. The exit only succeeds at stage 11.

For a defense demonstration, try the exit first, toggle a breaker too soon, then inspect state at a breakpoint in act(). Show how the same radio and map return different results at different stages. The optional coat note explains why Martin feared losing his shifts.

