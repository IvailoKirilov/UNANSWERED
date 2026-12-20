# UNANSWERED — HD V6.2 BG

**17 November 1988, Station 04, Sever industrial complex.** On your first night shift you inherit Viktor’s desk, his unfinished paperwork and three VHS recordings. Reconstruct what happened to Elena before another call comes in.

![Station 04 at night](UNANSWERED-HD/src/relay.png)

## Play

On this branch, choose Code → Download ZIP, extract it, then open **UNANSWERED-HD/UNANSWERED-HD.html** in a desktop browser with WebGL 2. Select **Започни смяна** and allow mouse capture. The game has Bulgarian subtitles and synthesized Bulgarian voices. It uses flashing lights and radio noise.

Move with WASD, look with the mouse, interact or advance dialogue with E or click, open the journal and map with I, close equipment with Q and pause with P. Progress lasts until reload. The [original low-poly edition](UNANSWERED/README.md) is separate. Older comparison pages and screenshots in the repository root predate V6.2.

## Develop

[Start with the branch handoff](UNANSWERED-HD/docs/development.md) for the change history, source map, audio workflow and remaining validation. Use Node.js 22.12 or newer.

~~~sh
git clone --branch hd/v6.2-bg https://github.com/IvailoKirilov/UNANSWERED.git
cd UNANSWERED/UNANSWERED-HD
npm ci
npm test
npm run dev
~~~

## Bulgarian project documentation

- [Installation and controls](UNANSWERED-HD/README.md)
- [DOM events and defense examples](UNANSWERED-HD/docs/dom-events.md)
- [Assignment checklist](UNANSWERED-HD/docs/checklist.md)
- [Assets, licenses and AI credits](UNANSWERED-HD/docs/assets.md)
- [Test results and limitations](UNANSWERED-HD/docs/playtest.md)
- [Puzzle walkthrough with ending spoilers](UNANSWERED-HD/docs/puzzles.md)
