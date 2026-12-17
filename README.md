# UNANSWERED

A first-person psychological horror escape room built with Three.js, native DOM events and Web Audio.

![Forest Relay 06 at night](Menu-HD.png)

**22 November 1991.** Your first night shift at Forest Relay 06 begins with a closed incident and an unanswered emergency call. Step inside the previous operator’s VHS recordings, compare the past with the equipment in front of you, and decide what to do when the line opens again.

## Play offline

Download the repository using **Code → Download ZIP**, extract it and open one of the files below in a desktop browser with WebGL 2.

| Edition | File to open | What to expect |
| --- | --- | --- |
| [HD](UNANSWERED-HD/README.md) | `UNANSWERED-HD/UNANSWERED-HD.html` | Four recordings, expanded puzzles, custom instruments, detailed surfaces and lighting |
| [Low poly](UNANSWERED/README.md) | `UNANSWERED/UNANSWERED.html` | The original three-tape route with simpler geometry |

Select **Begin shift** and allow mouse control. Move with **WASD**, look with the mouse, click to interact, use the wheel to tune, press **Q** to step back and **I** to read the field log. The game uses flickering lights and radio noise.

Open `Compare.html` locally to compare the two editions.

![HD station interior](Station-HD.png)

## Development

Each edition is a separate Vite project. Run the following in a terminal with Node.js 22.12 or newer and npm installed. For the original edition, change the folder to `UNANSWERED`.

```sh
cd UNANSWERED-HD
npm ci
npm test
npm run dev
```

Run `npm run build` followed by `node standalone.js` to regenerate the offline HTML.

## Project notes

- [DOM events and demonstration guide](UNANSWERED-HD/docs/dom-events.md)
- [Models, materials and credits](UNANSWERED-HD/docs/assets.md)
- [Playtest notes](UNANSWERED-HD/docs/playtest.md)
- [Puzzle solutions — spoilers](UNANSWERED-HD/docs/puzzles.md)

Developed with assistance from OpenAI Codex. Each edition includes its own documentation and the Three.js license.
