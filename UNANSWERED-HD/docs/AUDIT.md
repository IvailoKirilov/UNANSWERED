# UNANSWERED HD · Phase 0 audit

## Recheck at 32a3bcb · 21 December 2026

The original review below describes 4ddea44. Use [current route, voice and event ledger](coverage.md) with the supplied [assignment](source/ASSIGNMENT.md) and [story](source/STORY.md). Each line of the extracts represents one Word paragraph, including table cells. Formatting and illustrations are omitted. The story appendix permits the three linked spaces. The literal one-room requirement remains a grading risk.

Two solve runs reached both exits with the expected costs. Of 144 caption IDs, 143 occur on these paths including the intro. ID 150 is optional at the bed during friend (interaction.js). All have a nonempty voice entry. 143 match source wording after removing punctuation and case. ID 9 dramatizes S10. No new date or name discrepancy found in this comparison. The earlier stale journal date, replay overwrite and CRT discrepancy have fixes in game.js (shiftDate, play/eject, missing), interface.js and monitor.js. The historical ledger uses Word paragraph numbers for speech and different runtime IDs. The new ledger uses runtime IDs.

### Measurements before this pass

World X × Y × Z in cm rounded after room construction, batching and one animate call in the scale.test.js harness. Values include attached hardware. The TV faces sideways. The floor centre is a measuring reference, not the hinge. Targets in src/scale.js.

|Assemblies|Actual cm|
|---|---|
|Desk, chair, cot|601×73×122, 71×103×66, 71×60×188|
|S-4, each slider|93×200×25, 18×199×143|
|Locker, protocols, service shelf, parts|119×184×87, 157×209×63, 157×209×58, 170×196×65|
|Cart, TV, printer, receiver with microphone, terminal|56×81×74, 42×42×47, 53×35×43, 51×20×24, 55×45×44|
|Each phone, mug, journal, drawer|25×15×21, 13×10×9, 30×2×35, 118×18×84|
|Camera, clock, map, patch, scope|65×58×34, 18×62×54, 33×114×193, 52×109×156, 35×109×156|

Shell from room.js:33,224–248 and partitions.js:45–76. Ceiling 262.4 cm, outside sill 88.6 cm, inside glass starts at 107 cm. Open leaf edge at 51.5 cm and jamb at 163.8 cm leave 112.3 cm. Service passage 140 cm between colliders. The S-4 frame leaves 89.5 cm. Large furniture fits the ±10% envelope but that alone cannot verify the smaller controls or alignment of furniture with its collision rectangle.

### Priorities for this pass

1. Check actual movement through the gates, accessory geometry, handling of the archive glass, label legibility and the room renders. Earlier comparison images are absent from this checkout.
2. The director now has four-point paths, focus and FOV. The rig clones the window material, very short shots can be suppressed, and queued caption timers compete. Check skipped intro, tape returns, relay, ambient cues and player control. Inspect the 04:16 and 23:55 transitions.
3. Check selector fixtures, wrong answers, interim panel state and subtitled audio when muted. Exercise the full browser routes and grade presentation after fixes. Preserve the January rehearsal schedule below. Completion time and laptop performance need real players and hardware.

## Historical baseline at 4ddea44

21 December 2026 · hd/v6.2-polish from hd/v6.2-bg at 4ddea44 · Spoilers through both endings

**Keep the puzzle chain. Fix the conflicting evidence first.** On tape 03 the journal can say 14 November while the HUD says 10 or 11 November. At the critical missing segment the HUD switches to a square while the CRT still generates a running play indicator. Both undermine the player's reason for comparing two clocks. The biggest scale problems are the television, handset and radio. A separate replay probe confirmed that stopping tape 01 can overwrite earlier task choices in the journal. The calculated opening of each fully retracted slider clears the 90 cm goal.

The branch lacks docs/source/ASSIGNMENT.md and STORY.md. I used the supplied Bulgarian assignment and UNANSWERED_Story_V6_2_BG.docx. S numbers count Word body paragraphs in XML order from the title, including table cells. File references are relative to UNANSWERED-HD, with bare JS filenames under src/. I means implemented in the inspected code, P means partial, M means missing at the indicated integration point. These are coverage findings. Test evidence is identified separately.

## Verification and limits

- Node 24.22.3, locked dependencies. npm test passed six files. Running node --test --test-isolation=none separately reported 19/19. npm run build passed. Running node standalone.js against that dist in a temporary directory produced byte-identical HTML (SHA-256 1ef8416bd4c3b14208a98eea735da373d188ecdd5bc3d0a737caccb015889713).
- I exercised solve with the test fixtures across both signature states and both exits, collected the actual dialogue queues, compared the Bulgarian text and probed the embedded MP3 durations with ffprobe. The fixture supplies the key and loaded tape directly (game.test.js:164–198). This cannot verify picking, form handling, comprehension or audibility.
- Playwright and local Chromium loaded the real Vite modules and textures. I measured the built scene and rendered four diagnostic views at 960×540 with a fixed camera, without the full game HUD, environment capture or live monitor. No full browser walkthrough, laptop performance test, restart listener census or novice timing in this audit. docs/playtest.md:7–20 records earlier accelerated runs.
- No gameplay edits, asset regeneration or voice synthesis. Remaining phases await approval.

## Story and puzzle coverage

Read together with the per-line ledger at the end. Each row distinguishes the playable action from its staging. The ordered step table is game.js:62–481. The active place guard is game.js:590–595. Equipment forms generally validate in solve after a delegated action.

|Story|Status|Beat, object and evidence|Gap or consequence|
|---|---|---|---|
|S1–14|P|17.11.1988, 21:12, driver, bridge, radio question, station plaque, keys, door and ring. game.js:48–60,484–515, room.js:220–222, cinema.js:226–261|M for a clearly staged river with five lit rows and the sixth dark, headlight sweep, handoff, wedge and bag. One door effect plus bell. Early handle only gives text.|
|S15–17|P|Desk, cot, archive, passage, interior glass, TV and service equipment. room.js:264–459, partitions.js:62–80, wings.js:53–164,260–274. Archive ambience falls to 12% in audio.js:54–62.|Window sightline to chair needs a walking check. Light oscillates by era, without a common relay cue (wings.js:345–348).|
|S18–21|I|hello → roster. Select Радев, sign 17.11. Log identifies Виктор through 14th, transfer 15–16 and OP.04 as post. game.js:603–617, equipment.js:101–116|The new operator stays silent.|
|S22–26|P|test → spare → install. Channel 04, hold, flip and choose Б, fit and test, 80. Costs and three temporary repairs logged. equipment.js:117–153,618–627,665–668, game.js:618–638|Failure is captioned. Needle follows channel (room.js:896). Log entry automatic. No physical panel lid to uncover costs.|
|S27–31|P|silence → jobs. Елена before pickup, silence, zero incoming calls, two independent task rows. game.js:90–110,639–643, equipment.js:44–54,154–157|Call follows installation irrespective of passage position. Shorter “Отложи” wording.|
|S32–38|I|partner → reply → water. Expand “С кого”, type Иво, transmit 06, crate caption, record water and limited access. game.js:111–124,644–651, equipment.js:158–170,657–660|Pencil column and readback use the panel and player action.|
|S39–45|I|folder → sign. Archive 06, print, missing technician, sign as OP.04 or defer, same access. equipment.js:53–55,171–181, game.js:652–662, wings.js:349–355|The print cue does not require looking through glass.|
|S46–53|P|handle → kit → play1. No link, half I, failed relay, landslide, S-4 shelf, tape instead of manual. game.js:138–163,669–677, equipment.js:182–185,448–458|No reversible illustrated note or animated handle. Garage exchange condensed to text.|
|S54–65|P|26.10, overtime call and three-line caption. game.js:157–164, main.js:246–276, monitor.js:6–59|M for hand moving cup to stain, three separate phones and continuous change from recorded view to Виктор.|
|S66–82|P|backlog. Process 02 and jam, 06 remains open. Argument with Елена follows. game.js:165–171,639–643, equipment.js:186–192,555–566|Deferral plays a page sound. No deliberate silence per click or timed fan-only pause.|
|S83–88|P|jam → falseSign. Turn twice, one outstanding check, missed bus, three readable requests, forced signature. equipment.js:193–206, game.js:172–185,655–667,678–680|Ticket transfer, clock glance and sudden quiet mostly captions.|
|S89–96|P|plate → drawing → play2. Hold E and pull, lift list in present, repeat, get half II and VHS 02. Card points to printer and August. game.js:186–212,681–689, equipment.js:207–210,669–677|M for dust silhouette, lifting card and combining paper in 3D. Refusals and rota already logged. Only the key can be retained early.|
|S97–110|P|22.08. Joke, unauthorized line, covered sign and hint. game.js:206–219, equipment.js:215–222, main.js:192–193|Starts in service. No two-finger window opening, physical sketch taped to glass or staged laughter.|
|S111–122|P|august. ○ → ║, position 7, note bars, test, third lamp dialogue, pencil log and extra tone. equipment.js:514–540,555–564, game.js:588,690–700|Wrong pair gives static instead of voice echo. All three dots appear together. Empty chair and pencil inscription lack dedicated shots.|
|S123–127|P|reconnect → callback. Wipe to reveal VII, repeat, 60 and drawer unlocked. Repeated Павел and crate then live denial. game.js:220–233,701–704, equipment.js:661–664|Wiping optional. No threshold trigger or receiver power switch.|
|S128–139|P|pending → order → boss → tomorrow. Water, name, replacement, second page, death, Радев, eject, 18.11. game.js:234–264,672–674,711–713, equipment.js:224–229|M for letter-by-letter erasure and delayed self-image. Live CRT cannot replay the player's prior action. Future page timing differs (dressing.js:122–139).|
|S140–144|P|roll → returned. Key, arrow, 06-117, receipt, originals and stamped envelope lead to VHS 03. equipment.js:685–709, game.js:265–280,714–721|No clearly dated 15.11 rewind stop, physical lever reveal, repeated window traversal or three-date box. Chair does swivel (wings.js:355–359).|
|S145–151|P|play3 → loop. Six drafts caption, bed/book, one teleport, 04:16, wet fingerprint description and optional repeat via bed. game.js:281–294, main.js:231–239, interaction.js:30–32|M for torn page, stripped radio, second doorway loop. Repeat line can fire repeatedly at bed.|
|S152–165|P|friend. Choose Павел after first return. Long pause, help while staying connected, 23:41 meal caption and physical dish. game.js:295–309,608, wings.js:271–273,358|M for sitting, paper fold to “получено” and dedicated simultaneous bed/desk reveal. State already enters 23:47.|
|S166–179|P|emergency → internal. Receive 06, smoke, one inside, accepted vs no crew. game.js:310–323,722–730, equipment.js:236–244|No repeat-send with same number or dedicated sector blackout tied to 23:47.|
|S180–218|P|manual. S-2 misdirection, S-4, service, −4, dates 05/12/19/26.10, red failure, certification and 23:52 exchange. game.js:324–330,584–587,731–735, equipment.js:245–252,547–549|Wrong page is text. Thumb, sticker, cough, failed mechanism and 23:52 clock lack distinct staging.|
|S219–233|P|other → memory. Restore connection, 23:54 preparation, frozen reconstruction and false earlier warning. game.js:331–351,527–545, main.js:432–446|HUD and TV disagree. No dedicated overhead freeze shot. Preserve the false memory.|
|S234–242|P|cancel → mute. Only cancel then zero, automatic after 12.5 s in each open panel. Incoming lamp and AUDIO II caption. equipment.js:253–256,466–470, game.js:352–365,736–738|No side view of Виктор acting. 23:58 is text before morning, without a running tape clock.|
|S243–260|P|report. Morning exchange, two accounts, cross only 012, sign and log 00:20, 00:25 and 01:17. game.js:359–375,739–741, equipment.js:257–278|Checkbox order is DOM order. No progressive erasure or fixed signature frame.|
|S261–274|I|timeline. Case, smudge, shared clock, 23:54 → 23:55 → 23:58, off proof and zero sent. game.js:376–385,582–583,742–750, equipment.js:279–289,742–765|Both paper and line log appear in the same form. Box note is a caption.|
|S275–288|I|buffer → audio. 06-117 and 23:55 reveal 26.10 attachment and pre-send cancellation. Seek 23:58 on II to hear approval after cancellation. game.js:386–403,751–758,823–828|P for physical reconstruction. No actor moving chair in footage.|
|S289–296|P|gain. At least 65, three calls, 00:12, fan, fragment and emergency light, 40. game.js:404–415,759–772, room.js:880, wings.js:345–348|Slider gates playback. It does not amplify a live track. Outage precedes the walk, and the sector flash is a caption.|
|S297–305|I|cover → finalLink → locate → route. Key, overlay, cable, III, Павел and Иво, lower entrance, blue barrier, Радев and river route. game.js:416–441,705–709,773–793, equipment.js:710–716,760–772|Carrier only is captioned. Map verifies a route, never whether the call is live.|
|S306–321|I|review → decision. Form-dependent response, one patient, warning repeated now, latest signed/open attachment, send or cancel and reopen free. game.js:722–730,780,794–811, equipment.js:321–334,440–441,717–727|Reopen writes step in the UI. Move this transition behind game.js during approved work.|
|S322–335|P|Send 25 → confirm river → local 15 → leave. Wrong setting resets, optional originals, accepted receipt, dispatcher, survival and two signature variants. game.js:461–480,798–802,812–847, equipment.js:335–346,379–385,442–447|Receipt carries the change. No journal strike-through or distinct black extract.|
|S336–345|P|Cancel → remote 40 → leave. Warning, Радев, optional copies, unchanged receipt, closing door and unknown voice. game.js:803–820,834–847, cinema.js:263–271, main.js:282–294|Both branches crack door before push. Evidence adds commission sentence even here. No rescue outcome for Иво, as intended. No separate silence/title beat.|
|S346–400|P|Author chronology. Evidence sources and distinction between post and person preserved by game.js:610–616,663–667,742–771,823–829. See also S261–321.|January start, September pressure, second-source policy, 25–30 min counterfactual, medical and removal dates are largely author background. No need to add exposition or claim survival was certain.|
|S401–403|P|Seven speaking roles plus radio and unknown voice. main.js:182–206, audio.js:54–62,151–161, docs/recording.md:3–10|Synthetic delivery, pauses and missing sound captions need listening and silent-mode reviews. No player or Иво voice required.|

## Physical audit in centimetres

The measured size is the **world X × Y × Z** extent after room.js:843–871 batches and indexes the geometry. A wall facing east or west has its face width on Z. Targets use the same axes and are design suggestions, using the prompt's reference sizes where supplied. They are not factory specifications. Paths are zero-based children of the scene in this run. They may change after edits.

Measurement recipe — import loadStation and await the maps, build room(new THREE.Scene(), newGame()) with that same loaded scene, animate once at t=0 with doors shut and call updateMatrixWorld(true). For each mesh transform the position vertices with matrixWorld via Box3.expandByObject(mesh,true), union child boxes and multiply by 100. Include hidden descendants for the size of the full assembly. Exclude exterior instancing and landing clones. Use child rows for the solid where the parent includes a planar shadow, glow, cable or hidden part (models.js:135–160). AABB overlap is a clearance warning, not proof of triangle intersection. A static view cannot certify every moving pivot or mirrored label.

|Physical object and path|Measured|Target|Finding and source|
|---|---|---|---|
|Station plaque · 0.0|354.0×37.0×5.8|350×35×6|Keep readable after lowering soffit. room.js:220|
|West partition · 14|55.7×320.2×700.0|50×270×700|Includes signs and trim. Lower lintel and pipes with ceiling. partitions.js:45–98|
|East partition · 15|55.7×320.2×700.0|50×270×700|Same shell, opposed local frame. Verify both faces from each room. partitions.js:45|
|Archive slider · 14.3|17.6×228.0×143.0|15×200×100|Wired pane and two handles. Sliding pivot is correct. Preserve clear travel. partitions.js:99–150|
|Service slider · 15.3|17.6×228.0×143.0|15×200×100|Same leaf, different world sign. Check pocket when reducing width. partitions.js:99|
|Archive sign · 14.1|9.7×33.9×143.0|8×24×105|Pair faces opposite ways intentionally. partitions.js:79–97|
|Service sign · 15.2|9.7×33.9×143.0|8×24×105|Lower both with header. partitions.js:79|
|Passage light · 24|58.0×4.7×16.0|60×5×16|Should clear lowered chase. wings.js:64|
|Window glass · 0.2|486.0×164.0×0.0|400×155×1|Plane. Re-seat latches and rain mask with sill. room.js:231, dressing.js:249|
|Oak surface · 0.7|601.0×2.1×112.8|360×3×85|Top at 91.15, target 73–75. Treat as a continuous workbench or two bays. room.js:265–267|
|Subtop · 0.9.13|601.0×6.6×112.4|360×5×85|Align front lip, original overlaps oak slightly. workshop.js:658|
|Pedestals and rails · 0.9.14|600.0×77.5×109.8|360×65×80|Feet start 0.35 above zero. Floor is −0.1. Re-seat after resize. workshop.js:665|
|Виктор drawer · 0.10|118.0×22.1×83.8|65×16×55|One moving of six. Rail translation, no hinge. Keep front accessible. workshop.js:663, room.js:891|
|Other drawer ×5 · 0.9.0|118.0×22.1×83.8|65×16×55|Five look equally usable. Differentiate moving pull. workshop.js:674–710|
|Folder · 0.10.2|41.7×2.5×35.8|32×2×25|Rotated paper. Check top clearance when closing. room.js:278|
|Drawer pencils ×3 · 0.10.3|5.8×2.4×29.4|4×1×18|Long even with yaw. room.js:296|
|Waste bin · 0.9.12|50.8×57.5×50.8|32×40×32|Outside desk footprint. Keep separate 56.6×54 solid aligned. dressing.js:248, workshop.js:742–774|
|Lamp with lead · 0.11|157.2×85.5×64.2|75×55×40|Cable enlarges bounds. Base on desk, keep shade off paper. workshop.js:473|
|Lamp head · 0.11.0|36.3×35.8×38.5|20×18×20|Oversized against page. workshop.js:473–569|
|Schedule stack · 0.12|43.6×13.2×36.3|32×5×24|Tall stack shares paper ID. workshop.js:713|
|Journal · 0.14|49.6×3.8×57.9|26×2×33|Large rotated page. Keep actual printed target after shrinking. dressing.js:114|
|Desk pencil · 0.37|11.6×2.3×32.4|6×1×18|Long by comparison with real stationery. models.js:178|
|Writing pad · 0.27|123.0×0.5×77.9|65×0.5×42|Reduce with desk. dressing.js:142|
|Enamel cup body · 0.15|18.2×22.2×18.2|9×10×9|More than twice typical height. room.js:335–361|
|Coffee · 0.16|16.2×0.5×16.2|8×0.5×8|Keep below rolled rim. room.js:362|
|Handle · 0.17|9.3×14.2×2.4|4×7×1|Rescale control points with shell. room.js:369|
|Coffee ring · 0.28|21.0×0.0×21.0|10×0×10|Centre about 24 cm from cup. No October move. dressing.js:149|
|Overtime papers · 0.21|48.8×8.9×49.1|33×3×25|Hidden initially. Shares space with dish in tape 03. room.js:428,882|
|Meal · 41|38.6×5.3×38.6|25×4×25|Visible after friend. Check stack penetration during incident. wings.js:271,358|
|Corkboard · 0.29|116.5×123.5×13.8|90×70×7|Terminal in front obstructs papers. dressing.js:165|
|Calendar · 0.30|74.0×101.7×8.1|35×50×3|Large English November print in all eras. dressing.js:195|
|Directory · 0.18|154.0×32.0×4.5|95×22×4|Floats across view of window. Routes to radio. room.js:380, interaction.js:8|
|Terminal group · 0.20|197.8×144.5×64.5|55×43×46|Includes shadow and phone. No keyboard. room.js:420|
|Terminal case · 0.20.0|115.0×84.0×22.0|55×43×40|Shallow wall panel, rear at Z −331 vs wall −350. Add support. room.js:420|
|Screen · 0.20.2|74.7×39.4×2.0|35×26×2|Wide display for period CRT. room.js:423|
|Single phone · 0.20.6|26.2×108.4×24.3|25×14×23|Cradle and flexible cords exist. Need two additional phones and dial or keys. operator.js:36–174|
|Handset · 0.20.6.0|17.2×63.5×20.4|7×23×8|Vertical length 63.5. Preserve pickup pivot and plugs. operator.js:52|
|Radio plus stand · 0.19|133.0×63.9×62.9|55×25×30|Large assembly. English keys, no visible two-symbol spare socket. room.js:397|
|Receiver housing batch · 0.19.13|100.6×49.2×50.4|38×23×26|Detailed dials and meters. Resize independent of microphone. workshop.js:216|
|Knob · 0.19.1|16.8×16.8×5.3|5×5×2|Rotation follows channel. room.js:897|
|Dial · 0.19.0|41.8×10.8×3.2|17×4×1|Needle does not drop on failure. workshop.js:243|
|Microphone stand · 0.19.3|31.4×61.5×24.9|14×30×14|Foot matches worktop height. Keep pivot. workshop.js:327|
|Capsule · 0.19.3.0|19.0×24.6×17.1|9×12×8|Large grille and yoke. workshop.js:347|
|Tape editor · 0.22|97.8×58.6×37.3|45×24×25|Shadow reaches below top. English cut controls alias camera. editor.js:7–20|
|Editor body · 0.22.0|56.9×35.8×16.4|45×24×25|Separate feet. Avoid implying timeline is solved here. editor.js:12|
|Chair · 42|77.8×125.4×72.1|65×100×65|Swivel over five casters, collider 72 square. operator.js:178|
|Seat · 42.0.1|66.3×14.7×64.6|55×10×52|Top Y 55.23, aim 45. AABB includes rotation. operator.js:197|
|Backrest · 42.0.0|55.5×42.2×34.6|48×43×23|Lower with seat, preserve spring bracket. operator.js:300|
|Caster leg ×5 · 42.3|8.7×15.7×35.1|7×10×30|Representative spoke along Z. Wheel meets floor. operator.js:268|
|Cot · 40|89.6×73.7×188.0|70×65×190|Length plausible. Too broad, collider 90×187. wings.js:260|
|Mattress · 40.0|84.0×16.0×182.0|68×12×185|Thick, sits on rails. wings.js:263|
|Pillow · 40.1|64.0×16.4×39.0|55×13×35|Bottom at 57.3 vs mattress top 58. Soft overlap credible. wings.js:264|
|Book · 40.8|26.0×5.5×37.0|16×3×23|Large ledger rather than paperback. wings.js:269|
|Ticket · 40.9|8.0×0.8×18.0|5×0.1×12|Thick, enters closed book. Expose date. wings.js:270|
|Camera and mount · 43|65.4×70.3×34.5|45×55×22|Highest point 320.1. Lower mount with ceiling. wings.js:275|
|Camera · 43.1|54.5×37.6×23.7|35×17×16|Check lens and monitor eye together. wings.js:289–327|
|Cart with TV · 27|125.2×223.2×164.6|55×125×65|Combined height exceeds doors of target size. wings.js:68|
|Cart top · 27.3|102.0×8.0×159.0|50×4×65|Top Y 91, aim 80. Three thick shelves. wings.js:74|
|Cart wheel ×4 · 27.5|8.0×20.6×20.6|4×10×10|Large fixed axle wheels. wings.js:78|
|TV with VCR · 27.0|125.2×131.2×141.5|42×53×48|Includes hidden cassette. Cart resets .735 scale to 1.05. wings.js:73|
|CRT casing batch · 27.0.17|102.9×111.2×141.5|42×40×48|About triple target width. Curved glass exists. workshop.js:393, room.js:175|
|CRT face · 27.0.2|3.4×66.7×86.5|2×27×36|Keep curvature, align monitor. room.js:440|
|VCR · 27.0.3|84.0×19.9×128.1|34×10×43|Slot and buttons exist. No independent target. room.js:455, models.js:154|
|Slot · 27.0.4|3.1×8.9×74.5|2×3×20|Check tape clearance and insertion travel. room.js:456|
|Tape in deck · 27.0.6|28.4×6.8×57.8|10×2.5×19|Different scale from loose tapes. room.js:458|
|Hidden VHS 01 · 0.10.6|37.0×9.2×22.1|19×2.5×10|Legacy drawer prop. room.js:300,906|
|Hidden VHS 02 · 2.12.2|37.0×22.1×9.2|19×10×2.5|Upright in locker. room.js:632,907|
|Hidden VHS 03 · 2.13.3|37.0×22.1×9.2|19×10×2.5|Upright behind hatch. room.js:647,908|
|Protocol shelving · 28|196.0×266.0×71.0|150×210×42|Case 196×258×68, header extends above it. wings.js:82–134|
|Service shelving · 29|196.0×266.0×71.0|150×210×42|Same construction rotated π. No distinct physical press plate. wings.js:83|
|Pull-out tier · 29.0|196.0×43.3×68.0|145×35×40|Only S-4 slides 25 cm. Check exposed rails and moving clearance. wings.js:86–88,343|
|Storage rack · 3.2|72.0×225.9×110.3|50×210×100|Boxes reach 226 high. workshop.js:570|
|Canisters ×2 · 3.2.0|28.4×50.9×35.7|24×36×28|Check clearance to next tier. workshop.js:570–616|
|Lower carton · 3.2.2|55.3×43.1×76.4|38×30×55|Oversize, upper carton similar. workshop.js:617|
|Upper carton · 3.2.3|57.2×43.1×77.6|38×30×55|Lid reaches above frame. workshop.js:624|
|Toolbox · 3.2.4|58.9×54.9×80.0|28×30×50|Open lid included. No current task. workshop.js:633|
|Clock panel · 3.6.0|22.0×138.0×115.0|12×55×45|Archive wall, old adjustment labels despite read-only time. room.js:567|
|Clock surround · 3.6.11|10.8×93.0×93.0|8×40×40|Hands pivot centrally. workshop.js:422|
|Fuse bus · 3.5.0|22.0×106.0×160.0|20×80×95|West archive wall. No reserve meter or bus alias. room.js:461–482, interaction.js:3|
|Archive cage light · 3.3|17.8×23.9×52.9|12×16×36|Check clock clearance. workshop.js:776|
|Service cage light · 1.2|17.8×23.9×52.9|12×16×36|Check map clearance. workshop.js:776|
|Parts and returns · 30|213.0×265.0×81.8|140×190×55|One shared cabinet, ten fronts. No separate returns mechanism. wings.js:135|
|Steel carcass · 30.0|213.0×244.0×66.0|140×180×55|Sign top at 265, carcass top 244. Add supported header. wings.js:138|
|Valve ×5 · 31|30.4×39.0×47.9|23×25×25|Handwheel in vertical pipe bank. Check projection into aisle. wings.js:164|
|Riser · 37|13.6×312.0×13.6|10×270×10|Shorten and re-seat below ceiling. wings.js:165|
|Route map · 1.4.0|22.0×132.0×186.0|12×90×130|Wide face and old link keys. Check map vs adjacent panels. room.js:496–566|
|Map node ×6 · 1.4.10|9.3×16.6×16.6|5×8×8|Physical nodes open map parent. room.js:526|
|Patch panel · 1.9.0|22.0×108.0×149.0|20×65×90|One of two module targets. Three pairs on board, slider in HTML. wings.js:198, equipment.js:85|
|Jack ×6 · 1.9.29|2.4×15.8×15.8|2×5×5|Large bezels, match ○ and ║ to real labels. workshop.js:850|
|Scope · 1.10.0|22.0×108.0×149.0|24×55×70|Second module target. Dials suggest a different task. interaction.js:6–8|
|Scope dial ×2 · 1.10.2|12.2×26.4×26.4|5×8×8|Separate from form slider. workshop.js:802|
|Rear archive panel · 2.13.15|139.0×86.0×38.4|85×55×25|Aliases camera, near exit may distract. room.js:644|
|Hatch · 2.13.4|121.0×36.0×5.4|70×22×4|Old archive flag drives rotation. room.js:653,895|
|Fan and cage · 2.17|108.8×103.1×33.3|55×55×20|Large, supports continuing fan sound. models.js:368|
|Fan rotor · 2.17.0|85.6×83.7×7.8|45×45×6|Check blade clearance inside cage. models.js:368|
|Coat and hanger · 2.15|79.2×127.0×30.8|60×110×23|Sleeves near locker. Hidden in October. models.js:391, room.js:919|
|Locker · 2.12|119.0×224.0×87.2|90×180×55|High and deep with hinge hardware. room.js:610|
|Locker leaf · 2.12.1|114.3×223.0×24.6|89×178×10|Hinge at −91,282 XZ matches motion.js:31–48. Check open sweep. room.js:616|
|Spare fuse · 2.12.3|14.4×26.1×14.4|5×10×5|Large legacy target aliases locker. room.js:635|
|S-4 assembly · 2.1|129.5×224.0×31.1|96×200×22|Hinge at world X 162, right edge from inside. Preserve swing. room.js:573|
|Door slab · 2.1.1|126.0×224.0×9.5|90×200×5|Keep frame aligned and camera clear. room.js:603|
|Exit label · 2.1.2|74.0×17.7×0.0|50×12×0|Readable. Add separate dated inspection sticker where appropriate. room.js:605|
|Handle · 2.1.6|25.5×8.4×12.8|14×5×8|Static lever. Pivot should follow spindle. room.js:606|
|Lock plate · 2.1.3|11.2×29.0×2.8|8×23×2|Missing status display, hinged cover and physical selector. dressing.js:299|
|Key · 2.1.0|1.8×9.4×12.1|1×4×7|Hidden before cover. Test insertion depth. room.js:575,912|
|Printer · 39|96.5×65.8×79|54×35×42|Bottom Y 92 vs desk 91.15. Seat feet. Leave clearance in front. wings.js:204–259|
|Roll and spindle · 39.0|95.7×24.8×24.8|51×12×12|X pivot matches paper feed. wings.js:209–237|
|Strip · 39.1|68×0.8×41|30×1×23|Flat thick slab. Curl paper at slot. wings.js:238–254|
|Lower printer drawer · 39.2|85×16×34.2|45×9×24|Pull only. Add lock, replacement lever, thin roll and receipt. wings.js:255–257|
|Floor · 78|1920×12×700|Retain footprint|Top −0.1. Combined rooms, keep seam flush. room.js:211, wings.js:28|
|Runner · 71|261×1.1×349.4|200×1×300|Slight penetration below floor. models.js:629|
|Interior panes · 14.0, 15.0|1.2×90×144|1×90×144|Bottom 123. Wired glazing, retain seated sightline. partitions.js:70|
|Interior sill and top trim batch · 15.9|46×97.5×156|44×98×156|Includes gap. Keep separate from exterior sill. partitions.js:73|
|Fluorescent tube ×8 · 16–23|146×4.6×4.6|120×4×4|Lower the housing, beam and tubes together. wings.js:41–48|
|Main lamp fitting · 83|144.4×11.8×30.3|125×12×30|Lower with ceiling. room.js:247–264|
|Vent cabinets · 1.5, 1.7|43×112×68|40×100×65|Allow for louvres and collisions. room.js:661–673|
|Door beacon · 2.11|53×12.7×21|32×9×13|Red/green tied to ending. Add status text. room.js:609,939|
|Beacon cage · 2.27|69.8×23.3×29.2|40×15×20|Lower with frame. dressing.js:276–296|
|Landing deck · 2.3|600×16×410|Keep|Slightly below inside floor. Cinematic only. room.js:594|
|Rail post · 2.4|7×96×7|7×100×7|Keep outside door sweep. room.js:597–601|
|Rear vent base · 2.14|139×81×63|85×75×55|Resize with archive panel. room.js:642–645|

### Shell, passage and placement checks

- **Finished height** is 320.1 cm from floor to ceiling underside, target 260–280. Nominal plan is 800×700 in the middle and 560×700 on each side before partition thickness (room.js:211–246, wings.js:25–41). Exterior rough opening 480×162, bottom 108 vs target 90. Rain glass extends to 106. Update the hard-coded optics.js:230 frustum box as well as woodwork. Existing skirting, corner strips, pipes, vents and signboards are useful. No separate continuous cable tray identified.
- **Clearances** calculated from positions and colliders, not bounding boxes of empty space. Frame rough opening 144×231, clear between 8.4 cm jambs 135.6. Fully open centre −20 plus 71.5 half-leaf leaves 116.5 to collision edge 168, about 112.3 to inner jamb. A 45 cm body has 71.5 cm centre travel across the collision gap. Service passage between 20 cm collision strips at 16 and 176 is 140 wide, overhead slab underside 254. Both exceed 90 clear. Preserve at least 90 after resizing (partitions.js:63–80,121–150, wings.js:53–64, motion.js:1–27).
- **Pinch points.** Chair collider front-to-desk gap is 49.5 cm (−178 to −227.5), just 4.5 cm surplus over the body. Route around the chair. West fuse-board collider to cart at overlapping Z is about 84 cm between solids (−902 to −818), below 90. Cot to right partition is only 3 cm between colliders, a dead strip. Bed head and bench envelopes meet at a corner. Printer tray and pulled shelves lack dedicated moving colliders, unlike the desk drawer and locker (main.js:338–350). Verify by walking both ways and casting rays through open doors.
- **Merged detail limits.** Measurements cover the station by assembly, repeated objects by representative instance. Individual screws, binder covers, pipe clips, skirting runs and frame strips merged across objects have no independent post-batch box. Source dimensions for each of 160 binder spines are 10.1×24–38×1.6, proposed 8×32×1.5 (wings.js:92–122). Exit structural opening 126×226 with 12.5 cm jambs, target leaf 90×200. No confirmed reversed text in the four views. Check backs and open states separately. Objects represented only in HTML or narration have no measurable mesh. Prioritize a 42×15×17 keyboard, two 25 cm phones, roughly 10×4 service plate, 40×60 reserve panel and 22×30 S-4 controller. These are proposals, not measured assets.

## Cutscene and sound review

**Preserve the cue contract.** cinema.js:6–105 stores three vectors per shot. Only two are camera positions. The third is a fixed look target. update lerps from A to B with exponential easing or a smooth exit, with 9 mm vertical sine on drive and crossing (236–249). No curved camera path, moving target, shot FOV or rack focus. FOV belongs to resize (main.js:124–134). The event montage (cinema.js:106–155,218–235) selects by dialogue index, holding certain shots for two cues and wrapping modulo length. Selecting the same shot does not restart its timer. Long conversations revisit the same framing or settle into a static view. Some silent steps such as sign never consume a shot. The send response inherits decision's radio shot.

- **Drive.** Dashboard, cloned rain shader, synchronized twin pivots and wipe mask exist (cinema.js:157–209). Only hill carries the windscreen. Arrival cuts away at the radio question. Exterior trees and antenna exist (forest.js:108–145). The five windows on the approaching copy do not establish the six valley rows. Establish geography before handoff. Entrance opens to 1.36 radians, closes over 1.13 s then plays door and bell (cinema.js:250–262, audio.js:269–273). Give the double latch two distinct sounds and visual beats.
- **Editing.** Ordinary cuts are abrupt. Existing 6vh bars, centered speech, muted palette, scanlines, static, glow, vignette and grain are real (style.css:53–60,1345–1368, optics.js:189–206). Depth is available. Tape transport moves toward the CRT, adds snow, then relocates at 1.94 s. Several other events fade the canvas (main.js:226–277). monitor.js:6–60 captures a live 384×288 desk view near the screen at 12 Hz with wobble and scanlines. It has no recorded history or overhead-to-eyes blend. Use an explicit recorded-view cue for 23:58 distinct from the reconstructed warning.
- **Time and control.** talk clears input, E or primary pointer advances, camera returns to player on stop (main.js:150–180,307–318, input.js:229–258). T is gated during speech (main.js:467–477). No visible whole-scene skip. The 4.1 s minimum on leave protects the crossing. Cross swings to 1.53 radians, cuts to return at 2.55 s and recloses only on remote (cinema.js:239–269). The remote voice starts with crossing, before the scripted closing moment. The current menu combines outcome, extract, title and restart. Stage the title after the extract.
- **Audio.** Effects have spatial attenuation, filtered noise and tape ambience (audio.js:54–106,151–161,198–208). Voice MP3s use a separate media element and scalar volume (main.js:197–206). No role-specific filter or automatic ducking found. Bell, footsteps, feedback and mechanical cues do not each emit captions. Preserve the existing text timer when muted and verify meaning with sound off.

## Canon and continuity defects

1. **Three clocks.** main.js:433–446 distinguishes 14, 10 and 11 November. interface.js:12,21 indexes dates by tape number alone. Tape 03 always yields 14.11 there. room.js:447–448 still generates ▶ with elapsed seconds while the HUD uses ■ for memory/cancel/mute. The cinema header is hidden. Past minutes never advance between step stamps (main.js:379–386). game.js:527–545 omits 23:41, 23:52 and 23:58 as clock states. solve advances before speech, so a response can already carry the following time. Preserve the intentional 23:55 versus 23:58 contradiction in testimony.
2. **Print and labels.** Final desk binder reads 1989 (workshop.js:730–738). Serial “/ 89” at workshop.js:825 may be a model code. Hidden tape 01 says August, 02 says 06-26 (room.js:313–324,906–908). The visible calendar stays November during August and October (dressing.js:195–248). With the last two columns marked as weekends, d = i − 1 puts 1 November on Wednesday. In 1988 it was Tuesday. The printed header uses Cyrillic “ОП. 04” vs Latin OP.04 (dressing.js:68, game.js:615). Standardize. The future page appears at stage 8 and resets after ending (dressing.js:123–139). It should appear on eject and reflect the final decision.
3. **Language and roles.** The roster and dialogue use Радев, Павел, Иво, Елена and Виктор consistently. Лени is the scripted nickname. Preserve silent Иво. Replace visible English including NOVEMBER, Viktor / Last rota, NO LONE WORK (dressing.js:184–248), LISTEN/CALL/SEND, NO SIGNAL, FUSE, HOUR and RELEASE (room.js:405–408,444–453,473,569–571), TAPE EDITOR (editor.js:20), PATCH BAY and PHASE MONITOR (instruments.js:11–14), PLAY (equipment.js:458) and Mouse/Click (index.html:69). Keep the canonical title and technical identifiers.

## Appendix B, first-play risks and defense

**S405–418, environment and mechanisms.** I for WASD, normalized acceleration, mouse look, pointer lock with fallback, proximity/occlusion ray (2.95 m), modal movement lock, exit and restart. See input.js:41–85,226–260, main.js:296–368, interaction.js:13–33. P for inspection. Blocks flip via HTML, general rotation/read/return is missing. Phone, radio, terminal, printer, journal, archive, cassette deck, TV, parts, power, module, S-4 and door are all addressed above. TV and deck share one target. Power is represented through module forms and displayed charge. The archive fuse board is a misleading prop.

**S419–451, hints and state.** Two free levels reset on journal open (input.js:154–163,196–204, main.js:97). Every nonterminal step has both strings. The journal overview already names and locates the target (interface.js:4–16), sometimes giving more away than the first hint.

|Hint family|Status and evidence|First-time risk and smallest change|
|---|---|---|
|Probe|P game.js:77–96, equipment.js:472–488|Hint says half a second, timer requires 600 ms. Short release silently clears. Show hold progress and early-release feedback.|
|Archive|I game.js:186–205, equipment.js:669–677|A click on the plate only explains E. Demonstrate holding E after opening the panel. Keep the movement exclusive to S-4.|
|Connection|P game.js:213–226, equipment.js:533–539|Dots appear only at full success. Show two for correct wiring, four bars for tuning and a labeled third lamp.|
|Copy|P game.js:265–280, equipment.js:424–427,685–704|Early key sticks. Early roll reveals the record but moved is temporary and receipt requires roll step. Save the observation and avoid requiring another move.|
|Afterward|I game.js:288–309|Bed interaction triggers return. Offer an explicit phone direction after repeated bed attempts.|
|Incident|P game.js:324–330,584–587|S-4 is clear. Manual hint hard-codes four while local hint uses turns.|
|Conversation|I game.js:376–415|Off evidence and time both available. Keep first hint observational. Avoid displaying solution before comparison.|
|Exit|P game.js:416–480|“Green” points to a single III choice. Name the signal as well. After cancel, identify terminal as the place to reopen.|

The solved route retains 100 → 80 → 60 → 40, then either 0 remotely or 15 → 0 locally. solve checks location before charging, and requires signal, verified history, cover and listening at decision. leave rejects no ending or remaining energy (game.js:593,631,702,764,794–821). No complete-route bypass found in these checks. Listening is represented by gain acceptance before playback, so E can skip lines. Replay snapshots selected fields and restores them on eject (game.js:547–579). **Confirmed replay defect.** In a Node probe I seeded drawing with completed tape 01 and “Отложи / Отложи” in the overtime log, replayed through backlog choosing “Приключи” twice and ejected. The step returned to drawing and energy stayed 80, but the log now read “Приключи / Приключи”. Logs are shared through remember (game.js:521–523,642). The active tape control is unavailable at tomorrow/audio/gain in the present (equipment.js:448). Replay location resets by step (main.js:257–270). Test this explicitly.

S-4 error resets notch without charge. Cancel/reopen directly sets step outside solve. Key, copies, inserted tape and provisional patch also receive UI writes (equipment.js:528–532,628–656,692–695,717–735). Keep game.js authoritative for durable transitions. Closing clears timers, but an open form loses unsent settings, cards and selection (equipment.js:366–375,400–406). Wrong answers share staticFX. Test Q while typing, blur during hold and accidental loss of work. HUD has a hot reticle, E, one task and journal access. Meter container hidden in index.html:15–20. Charge appears on devices and journal. Loading percent, pause, quality, sensitivity, volume and zero bob exist (main.js:35–42, input.js:24–39, index.html:53–65). No subtitle size setting. Check 1366×768 with long Cyrillic entries and narrow buttons.

### S452–472 · DOM inventory and demonstration

|Event|Status and file|Purpose and demonstration|
|---|---|---|
|keydown|I input.js:229, equipment.js:774, main.js:467, menu.js:114|W+D, E hold, T tape, menu arrows|
|keyup|I input.js:249, equipment.js:786|Release W or plate|
|mousemove|P input.js:250|Look or fallback edge. No general inspect rotation|
|click|I equipment.js:584,596, input.js:215|Choose or pull a dynamic row. World uses pointerdown|
|pointerdown|I input.js:255, equipment.js:474|Activate ray target or capture transmitter pointer|
|pointerup|I equipment.js:487|Cancel unfinished hold|
|pointercancel|I equipment.js:488|Clear interrupted hold|
|input|I equipment.js:551, input.js:141, menu.js:44|Live tuning, search, settings|
|change|I equipment.js:555, input.js:259|Socket tones, FOV or quality|
|submit|I equipment.js:760|Cancel navigation, read fields and validate|
|wheel|P equipment.js:574|One notch by sign. Guard checks lamp and excludes select, otherwise applies across form regardless of focus. Arrows available|
|resize|I input.js:95, main.js:124|Projection and render buffers. Panel fit requires viewport test|
|dragstart|I equipment.js:742|Store card index and plain text|
|dragover|I equipment.js:749|Allow slot drops with preventDefault|
|drop|I equipment.js:752|Assign slot. Same function as two clicks at 495,611|
|timeupdate|P main.js:208|Progress follows media. Caption text changes at cue boundaries|
|ended|I main.js:212|Advance while playing and running|
|contextmenu|I input.js:258|Suppress canvas menu|
|pointermove|I input.js:92|Refresh activity for help fade|
|pointerenter|I menu.js:102|Select hovered menu action|
|pointerover|I menu.js:105|Nested menu hover sound|
|blur|I input.js:77|Pause, clear and mute|
|visibilitychange|I input.js:81|Pause hidden tab|
|pointerlockchange|I input.js:66|Handle Esc and intentional modal unlock|
|pointerlockerror|I input.js:65|Fallback controls|
|cancel|I input.js:190, equipment.js:792|Handle dialog Esc and resume|
|close|I menu.js:57,83|Restore mixer and feedback|
|focus|I menu.js:101|Keyboard selection in menu|

Show Verbose console, click the span inside a shelf button, observe “1 capture” on dialog then “2 bubble” on form. Log target stays span, currentTarget changes. closest finds the button dynamically after innerHTML replacement. The busy branch prevents default and stops propagation, but normal UI closes before speech. Use the journal for a reproducible stop. Its dialog capture plays sound, #items selects the record and stops the parent clearing it (input.js:206–225). Demonstrate E down → click before up, change + input → submit, drag/drop + proof → submit, then key placement, mode, wheel and submit. The first 17 rows are the eight Appendix B categories. All 28 named types have purposes.

### S473–476 · Assessment and timing

|Assignment and weight|Coverage and defense risk|
|---|---|
|§§2–4, 3D and movement 10|P. docs/checklist.md:5 explicitly acknowledges the discrepancy. Appendix B S406 records author clarification. Demonstrate one contiguous locked station, internal sliders, no trip to sector 06 and one exit on the map. This does not guarantee literal acceptance. Have the teacher confirm. If required, use the suggested low shelves and open passages.|
|§§4–5, events 20 and puzzle logic 20|I for thresholds of 10 mechanisms and 12 types in four categories. Show phone vs terminal, paper vs drawer, archive vs S-4, multiple outcomes and wrong-order guards. Use working targets. Legacy knobs are poor examples.|
|§5.2–5.4, propagation 15|I. See demonstration above. Explain why a canvas mesh is selected by ray while a form span is an event target.|
|§§6–7, state 15|I for tested routes and exit gates, P for replay isolation and browser restart evidence. menu.js:77–82 reloads the document. Verify newGame state, locked exit and one handler effect per click over three restarts.|
|Creativity 10|Strongest beat is discovering the three-minute reversal independently. Resolve the divergent clocks before adding visual noise.|
|§§8–10, defense 10|P. README.md, docs/dom-events.md, puzzles.md, assets.md, playtest.md and checklist.md exist. Record actual AI contributions and final test scope. Live change game.js:27 from 4 to 3. Check 472,584–587,733,813 and equipment.js:545. Manual hint game.js:328 and recorded counts remain four. Options at equipment.js:250 only cover 3–6 each way. Restore four for canon and tests.|

**30–35 minutes remains unverified.** Across four fixture runs, summing MP3 lengths and the text-only max(3, characters/14 + 0.9) in main.js:188 gives 660.6–664.9 seconds before interaction, transport, end minimum and interruptions. Six normal tape crossings add roughly 12 seconds at 1.94 s each. That leaves about 19–24 minutes for finding objects, walking, reading and solving, roughly 21–27 seconds per action on the 54–55 action routes. E, mute and replay change this budget. Do not equate step-stamped game clocks with elapsed time. With 2–3 new players record start, first independent room change, VHS 01, first correct explanation of 23:55 vs 23:58 before the reveal, decision and exit. Separate pauses, retries and requested hint level. Report individual times and median.

## Priorities through 4 January 2027

Scores use estimated impact 1–5 divided by effort in developer-days. Dates are a proposal assuming approval on 21 December. Dependencies determine calendar order. Reserve test time even if approval moves.

|Rank|Action and acceptance check|Impact / effort|Window|
|---|---|---|---|
|1|Prepare defense demonstration and verify room interpretation. Update credits, controls, event map and test record at freeze.|5 / 0.5 = 10|21 Dec clarification, 3 Jan pack|
|2|Unify dates, tape indicators, OP.04, S-4 hints and hold duration. Verify 14 → 10 → 11 → 17, 23:55 vs 23:58 and turns=3.|5 / 0.75 ≈ 6.7|29 Dec|
|3|Retain early evidence, isolate replay, clarify wrong answers and cancel/reopen, then test with muted audio.|5 / 1 = 5|30 Dec|
|4|Readability, subtitle size, visible charge, accessible lamps, return from inspection. Check 1366×768.|4 / 1 = 4|31 Dec|
|5|Full browser matrix, restart counts, FPS, draw calls, memory, offline smoke and novice runs.|5 / 2 = 2.5|1–2 Jan, recruit earlier|
|6|Measure against shared specs and resize shell, desk, phones, radio, printer, cart, racks and S-4. Keep grab points and collisions aligned. Compare rooms before/after.|5 / 3 = 1.7|22–24 Dec|
|7|Cues, controlled lens and VHS continuity, then drive, August test, 04:16, incident, exits and sound. Verify skip, restore and low preset.|5 / 4 = 1.25|25–28 Dec|

Recheck npm test, npm run build and node standalone.js after each approved phase. Freeze 3 January and reserve 4 January for offline launch and submission. If squeezed, simplify travel, omit the second window pass and retain a short desk loop per S474. Keep the three playable tapes, Павел call, evidence chain, mandatory audio step and both endings.

### Five manual checks most likely to expose regressions

1. Walk diagonally beside chair, drawers and gates. Reach phone, terminal, paper and drawer separately.
2. Interrupt transmitter, release E before pulling, blur during hold and resume. Check one response and no charge.
3. Pick up key early, move roll, stop and replay tapes. Compare present logs, inventory and charge.
4. Solve the timeline with both input methods, verify off proof and mandatory second audio, with sound muted and enabled.
5. Cross both signatures with both exits, cancel/reopen, fail local once, collect or leave copies and restart three times.

## Dialogue ledger

S is the Word paragraph. Each row gives the actual cue, source line and clip duration. I means a matching spoken line with a queue path and an embedded MP3. P identifies variations or conditional staging. Text-only wrong-page reply “Тук втори лост няма” (S184, game.js:732) and the fragment “…до долния вход” (S296, game.js:404–415) have no dedicated clip. Nonverbal beats are covered in the story table. ID 150 is optional. No claim is made about pronunciation.

|S|Status|Event · ID|Speaker and caption|Source|Seconds|
|---|---|---|---|---|---|
|9|I|intro · 8|Шофьорът — Виждаш ли моста? Там ме чакаш сутринта. Ако завали още, дотук няма да кача колата.|lines.js:2|6.16|
|10|P · paraphrased radio|intro · 9|Радио — Прибраха ли работниците от шести? … Приемате ли?|lines.js:3|3.47|
|11|I|intro · 10|Шофьорът — Долу всичко минава през вас. Даже сега, като затвориха шести, пак звънят оттам.|lines.js:4|6.01|
|13|I|intro · 12|Шофьорът — Виктор я подпъхваше под вратата, докато си вкара багажа. Внимавай, че се връща.|lines.js:5|6.01|
|19|I|hello · 18|Радев — Ало? Добре ли стигна? Чудесно. Потърси си името в графика. На предишния лист още е Виктор.|lines.js:6|7.34|
|21|I|roster · 20|Радев — Пусни пробата на радиото. Ще те чуя оттук.|lines.js:10|3.29|
|23|I|test · 22|Радев — А, този номер го знам. В металния шкаф има резервни блокове. Виж какво е нарисувано на гърба. Кутиите са еднакви.|lines.js:11|8.59|
|25|I|install · 24|Радев — Ето те. Запиши, че сме го сменили. Утре пак ще го търсим.|lines.js:15|4.73|
|28|I|install · 27|Елена — Четвърта?|lines.js:16|0.81|
|32|I|jobs · 31|Павел — Четвърта, чуваш ли ме? Павел съм. Запиши ни двамата с Иво в шести.|lines.js:17|6.01|
|34|I|reply · 33|Павел — Добре. Миналия път ме броиха два пъти, него го оставиха да си ходи пеша.|lines.js:18|5.77|
|36|I|reply · 35|Павел — Иво, остави го там. Мокро е до таблото. … Четвърта, дай да ни пратят човек да го види. Ние ще приберем само сандъците от сухия край.|lines.js:19|11.13|
|38|I|reply · 37|Павел — И си запази копието. Виктор накрая за всичко искаше копие.|lines.js:23|4.96|
|48|I|handle · 47|Радев — Я пусни дръжката. Ще опитам оттук. … Чу ли нещо?|lines.js:24|3.94|
|50|I|handle · 49|Радев — Пак е разкачен модулът. Виктор го свали миналата седмица. В архива има запис как се вади сервизният ключ. Дай ми минутка да се свържа с гаража.|lines.js:25|10.45|
|52|I|handle · 51|Радев — Ще пратя човек, щом отворят пътя. Дотогава ще те водя по телефона.|lines.js:29|5.22|
|57|I|overtime · 56|Виктор — Да?|lines.js:30|0.29|
|58|I|overtime · 57|Радев — Няма кой да те смени тази вечер.|lines.js:31|2.19|
|59|I|overtime · 58|Виктор — Как така няма кой?|lines.js:32|1.41|
|60|I|overtime · 59|Радев — Другият оператор е болен.|lines.js:33|1.70|
|61|I|overtime · 60|Виктор — Радев, вчера останах до сутринта.|lines.js:34|2.51|
|62|I|overtime · 61|Радев — Знам.|lines.js:35|0.52|
|63|I|overtime · 62|Виктор — Не, не знаеш. Казваш ми го всяка седмица.|lines.js:36|3.60|
|64|I|overtime · 63|Радев — Ще се опитам да намеря някого. Засега остани там.|lines.js:37|3.68|
|65|I|overtime · 64|Виктор — Разбира се.|lines.js:38|0.89|
|69|I|backlog · 68|Елена — Виктор, имаш ли минутка?|lines.js:39|1.75|
|70|I|backlog · 69|Виктор — Не особено.|lines.js:40|0.81|
|71|I|backlog · 70|Елена — Вратата пак не се отваря нормално. Този път едва излязох оттам.|lines.js:41|4.55|
|72|I|backlog · 71|Виктор — Подал съм заявка.|lines.js:42|1.33|
|73|I|backlog · 72|Елена — Знам, но...|lines.js:43|0.97|
|74|I|backlog · 73|Виктор — Четири пъти, Елена.|lines.js:44|1.67|
|75|I|backlog · 74|Елена — Добре. Тогава подай пета.|lines.js:45|2.09|
|76|I|backlog · 75|Виктор — А ти мислиш ли, че аз решавам кога ще изпратят някого?|lines.js:46|4.02|
|77|I|backlog · 76|Елена — Не съм казала това.|lines.js:47|1.38|
|78|I|backlog · 77|Виктор — Имам три телефона, Лени. В момента и трите звънят за твоята врата.|lines.js:48|5.25|
|80|I|backlog · 79|Елена — Обаждам се на теб, защото няма на кого друг.|lines.js:49|3.08|
|81|I|backlog · 80|Виктор — Ще видя какво мога да направя.|lines.js:50|2.25|
|82|I|backlog · 81|Елена — Добре.|lines.js:51|0.47|
|84|I|jam · 83|Радев — Прати ми справката, че колата чака само нея.|lines.js:52|3.32|
|85|I|jam · 84|Виктор — Тръгва ли вече?|lines.js:53|1.23|
|86|I|jam · 85|Радев — Преди десет минути трябваше да е тръгнала.|lines.js:54|2.82|
|100|I|play2 · 99|Виктор — Пак ти изяде края.|lines.js:55|1.46|
|101|I|play2 · 100|Елена — Знам. Затова свиря. Като броя до четири, все казваш, че си чул всичко.|lines.js:56|6.14|
|102|I|play2 · 101|Виктор — Щото знам какво има след три.|lines.js:57|2.14|
|103|I|play2 · 102|Елена — Е, сега какво имаше?|lines.js:58|1.59|
|105|I|play2 · 104|Елена — Помниш ли в неделя, като падна централата? Четирийсет минути ми даваше заето. Бях си донесла стол до телефона.|lines.js:59|7.94|
|106|I|play2 · 105|Виктор — Още ли чакаш да ти одобрят връзката?|lines.js:63|2.66|
|107|I|play2 · 106|Елена — Вече я вързах. Чакам да ми я одобрят.|lines.js:64|3.03|
|110|I|play2 · 109|Елена — При мен външната е с две черти. Само гледай да не ме върнеш пак в слушалките. Вече си чух гласа за цяла седмица.|lines.js:65|7.94|
|112|I|august · 111|Елена — Виж третата лампа. Трябва да е зелена.|lines.js:69|2.95|
|113|I|august · 112|Виктор — Зелена е.|lines.js:70|0.60|
|114|I|august · 113|Елена — Казах ти.|lines.js:71|0.76|
|115|I|august · 114|Виктор — И какво беше след три?|lines.js:72|1.67|
|116|I|august · 115|Елена — Пет.|lines.js:73|0.37|
|118|I|august · 117|Виктор — Горе ще светне ли?|lines.js:74|1.33|
|119|I|august · 118|Елена — Само лампичката за резервната линия. Ако пита, правим проба.|lines.js:75|4.70|
|120|I|august · 119|Виктор — А ако пита утре?|lines.js:76|1.18|
|121|I|august · 120|Елена — Утре аз ще му обяснявам. Ти си почини поне веднъж.|lines.js:77|3.76|
|126|P · shortened repeat|reconnect · 125|Павел — Миналия път ме броиха два пъти…|lines.js:78|2.27|
|127|I|callback · 126|Павел — Какво да повторя? Аз от половин час не съм те търсил. Я виж защо още не са дошли за водата.|lines.js:79|7.47|
|130|I|pending · 129|Елена — Виктор?|lines.js:83|0.60|
|135|I|boss · 134|Радев — Как така Елена? … Чакай малко. От радиото ли я чу, или от монитора?|lines.js:84|5.17|
|137|I|boss · 136|Радев — Виктор също ми звъня за това. Последната нощ отидох да го сменя. Седеше на пода с всичките тия листи около него.|lines.js:85|8.18|
|138|I|boss · 137|Радев — Казах му да си почине. На другия ден вече бяха написали, че си е тръгнал по негово желание.|lines.js:89|6.43|
|149|I|loop · 148|Елена — Виктор, там ли си?|lines.js:93|1.49|
|150|I|loop · 149|Виктор — Не.|lines.js:94|0.34|
|151|P · optional bed|bed · interaction.js:31 · 150|Виктор — Хайде де. Само му звънни.|lines.js:95|2.22|
|152|I|friend · 151|Виктор — Павел?|lines.js:96|0.55|
|153|I|friend · 152|Павел — Кажи.|lines.js:97|0.60|
|154|I|friend · 153|Виктор — Къде си?|lines.js:98|0.71|
|155|I|friend · 154|Павел — До втори сектор. Защо? ... Виктор?|lines.js:99|3.16|
|156|I|friend · 155|Виктор — Можеш ли да останеш малко на линията?|lines.js:100|2.35|
|157|I|friend · 156|Павел — Да. Какво става? Пак ли не си спал?|lines.js:101|3.40|
|158|I|friend · 157|Виктор — Не знам.|lines.js:102|0.65|
|160|I|friend · 159|Виктор — Не мисля, че е добре да оставам сам. Почнах да си мисля разни неща.|lines.js:103|5.09|
|161|I|friend · 160|Павел — Добре. Слушай ме. Остани на линията. Ще намеря някой да дойде при теб.|lines.js:104|6.16|
|163|I|friend · 162|Павел — Не затварям, Виктор. Тук съм.|lines.js:105|2.85|
|169|I|emergency · 168|Елена — Четвърта. Виктор, вдигни.|lines.js:106|2.46|
|170|I|emergency · 169|Виктор — Тук съм. Какво има?|lines.js:107|1.80|
|171|I|emergency · 170|Елена — Дим в контролното. Идва от стената зад таблото. Вратата не поддава.|lines.js:108|5.02|
|172|I|emergency · 171|Виктор — Къде си точно?|lines.js:109|1.15|
|173|I|emergency · 172|Елена — Вътрешното, при шкафовете. Дърпах лоста. Нищо. ... Знаеш ли кое е най-глупаво? Чувам вентилатора. Работи си.|lines.js:110|8.96|
|176|I|internal · 175|Диспечерът — Получих сигнала. Проверявам кой е на разположение. Ще ти се обадя.|lines.js:114|5.02|
|177|I|internal · 176|Виктор — Тя е заключена вътре.|lines.js:115|1.62|
|178|I|internal · 177|Диспечерът — Чух те. Ще ти се обадя.|lines.js:116|1.99|
|181|I|internal · 180|Елена — Виктор, виж ми вратата в папката. Димът е почернил инструкциите над лоста. Само S-4 разчитам.|lines.js:117|7.37|
|183|I|internal · 182|Елена — Лоста го дръпнах. Връща се сам. Под него има едно малко колело.|lines.js:121|4.75|
|203|I|manual · 202|Виктор — На сервизния селектор. После четири деления наляво.|lines.js:122|3.92|
|204|I|manual · 203|Елена — На сервизен е. Въртя... Едно, две... Четири. Чакай.|lines.js:123|4.65|
|206|I|manual · 205|Елена — Не реагира. Индикаторът си е червен.|lines.js:124|2.82|
|207|I|manual · 206|Виктор — Тогава пише, че трябва сервиз.|lines.js:125|2.51|
|208|I|manual · 207|Елена — Сервиз. Чудесно.|lines.js:126|1.62|
|210|I|manual · 209|Елена — Долу на касата има стикер от канцеларията. Проверена на двайсет и шести октомври. Кой я е проверявал?|lines.js:127|7.76|
|212|I|manual · 211|Виктор — ...Не знам.|lines.js:131|0.68|
|213|I|manual · 212|Елена — Добре. Няма значение сега.|lines.js:132|2.14|
|215|I|manual · 214|Елена — Идват ли?|lines.js:133|0.71|
|216|I|manual · 215|Виктор — Уведомих ги.|lines.js:134|0.97|
|218|I|manual · 217|Елена — Добре. ... Не затваряй, ако обичаш.|lines.js:135|2.66|
|221|I|other · 220|Виктор — Елена, ще пробвам другия канал.|lines.js:136|2.48|
|222|I|other · 221|Елена — Добре. Виж третия индикатор. Трябва да е зелен.|lines.js:137|3.84|
|223|I|other · 222|Виктор — Зелен е.|lines.js:138|0.55|
|224|I|other · 223|Елена — Казах ти.|lines.js:139|0.76|
|229|I|memory · 228|Радев — Видях, че линия четири мига. Какво правиш?|lines.js:140|3.55|
|230|I|memory · 229|Виктор — Не мога повече да чакам.|lines.js:141|1.70|
|231|I|memory · 230|Радев — Този канал не е разрешен. Ще започнат да проверяват всички протоколи. Включително твоите.|lines.js:142|7.03|
|232|I|memory · 231|Виктор — Тя е вътре.|lines.js:146|0.89|
|233|I|memory · 232|Радев — Вътрешният екип ще се погрижи. Остави ни да си свършим работата.|lines.js:147|4.94|
|235|I|cancel · 234|Елена — Виктор? Какво стана?|lines.js:148|1.83|
|236|I|cancel · 235|Виктор — Мисля, че ще изпратят някого.|lines.js:149|2.35|
|237|P · quote punctuation|cancel · 236|Елена — Какво означава „мисля?“|lines.js:150|2.09|
|239|I|cancel · 238|Елена — Добре. Ще опитам лоста още веднъж. ... Не искам пак да чакам. Виктор, моля те.|lines.js:151|6.09|
|241|I|mute · 240|Елена — Знам, че ме чуваш.|lines.js:152|1.51|
|245|I|mute · 244|Радев — Намерили са я.|lines.js:153|1.02|
|247|I|mute · 246|Радев — Виктор?|lines.js:154|0.60|
|248|I|mute · 247|Виктор — Кога стигнаха?|lines.js:155|1.12|
|249|I|mute · 248|Радев — Малко след един.|lines.js:156|1.04|
|250|I|mute · 249|Виктор — Толкова късно?|lines.js:157|1.12|
|252|I|mute · 251|Виктор — Тя ми се обади преди полунощ.|lines.js:158|2.01|
|253|I|mute · 252|Радев — Знам.|lines.js:159|0.52|
|254|I|mute · 253|Виктор — Казах ѝ, че мисля, че ще пратят някого.|lines.js:160|3.24|
|255|I|mute · 254|Радев — Виктор…|lines.js:161|0.60|
|256|P · quote punctuation|mute · 255|Виктор — Тя ме пита какво значи „мисля.“|lines.js:162|2.72|
|258|I|mute · 257|Радев — Върнах ти справката. В графата за повикване си я писал два пъти. Остави само това, което се потвърди от автомата.|lines.js:163|8.54|
|283|I|audio · 282|Радев — На четвърта ми светна резервната и угасна. Спря ли я?|lines.js:167|4.13|
|284|I|audio · 283|Виктор — Да.|lines.js:168|0.31|
|285|I|audio · 284|Радев — Добре. Остави вътрешния екип да се погрижи.|lines.js:169|3.40|
|286|I|audio · 285|Виктор — Сигурен ли си, че ще изпратят някого?|lines.js:170|2.93|
|287|I|audio · 286|Радев — Ще се свържа с тях.|lines.js:171|1.36|
|290|I · timestamp|gain · 289|Елена — Виктор? Още ли си там? (00:03)|lines.js:172|1.99|
|291|I · timestamp|gain · 290|Елена — Не чувам нищо отвън. ... Кажи нещо. (00:09)|lines.js:173|2.59|
|292|I · timestamp|gain · 291|Елена — Четвърта... приемаш ли? (00:12)|lines.js:174|1.80|
|298|I|finalLink · 297|Павел — Четвърта? … Иво е с мен. Гръмна нещо зад стената. Аз го изкарах, ама той не може да стане. При долния вход сме. При синята бариера. Чуваш ли ме?|lines.js:175|12.56|
|302|I|locate · 301|Радев — Никой не вдига. Пратих дежурния да види. От портала пеша има поне двайсет минути.|lines.js:179|6.06|
|304|I|locate · 303|Радев — Аз мога да ти отворя сега. После, ако пак заяде, няма с какво да те дръпна оттук. Видя какво стана с другата врата.|lines.js:180|8.59|
|307|I|locate · 306|Радев — Шести си го приключил. Някой обади ли ти се, че е ходил?|lines.js:184|4.39|
|309|I|locate · 308|Радев — Гледам, и ти още чакаш техник за шести. Аз от обяд чакам.|lines.js:185|4.47|
|311|I|review · 310|Радев — Този канал не е разрешен. Ще започнат да проверяват всички протоколи. Включително твоите.|lines.js:186|7.03|
|321|I|decision · 320|Павел — Ако ме чуваш, кажи нещо.|lines.js:190|2.12|
|325|I|decision · 324|Външен диспечер — Четвърта, имам ви. Долният вход откъм реката ли е?|lines.js:191|4.05|
|327|I|confirm · 326|Външен диспечер — Добре. Тръгнаха. Ще остана на връзка, докато стигнат.|lines.js:192|4.52|
|332|I|leave · 331|Външен диспечер — Павел? Виждат ви. Махни им с ръка.|lines.js:193|3.13|
|338|I|remote · 337|Радев — Добре. Дръпни се малко.|lines.js:194|1.91|
|340|I|remote · 339|Радев — Виждаш ли пътеката? Стой под навеса. Като разбера нещо, ще ти кажа.|lines.js:195|5.51|
|343|I|leave · 341|Непознат — Станция четири, приемаш ли?|lines.js:196|2.12|
