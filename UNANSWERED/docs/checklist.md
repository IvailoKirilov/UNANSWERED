# Assignment compliance · UNANSWERED

The Bulgarian assignment separates mandatory requirements from its sample puzzle ideas. The examples are optional. The implementation uses original station equipment.

| Assignment sections | Evidence |
| --- | --- |
| 1–3 · First-person room | One enclosed station. JavaScript controls free WASD movement, yaw and pitch, collisions, inspection, pickup and puzzle logic. Esc releases pointer lock. The menu provides start, pause and restart. |
| 4 · At least 10 interactive objects | Desk drawer, duty sheet, coat, channel directory, supply locker, ceramic fuse, VHS tapes, CRT deck, emergency bus, transceiver, archive, clock, route board and exit. Breakers, pulses and routing nodes respond separately. |
| 5.1 · 12 events across 4 categories | 16 distinct native types. Keyboard, mouse, pointer, wheel, form and window alone provide 13. Pointer lock and dialog events add three. See dom-events.md. |
| 5.2 · Registration and event properties | src/input.js uses addEventListener, target, currentTarget, preventDefault, stopPropagation, code, repeat, button, movementX/Y, clientX/Y and deltaY. |
| 5.3–5.4 · Propagation and delegation | The field log has dialog, items container, buttons and nested spans. Capture gives audio feedback, the container handles evidence on bubble, and the outer reset is suppressed for a selection. |
| 5.5 · Combined events | F then click to test or release, wheel then LISTEN, and a timed primary pointer hold with F. Releasing either input cancels dispatch. |
| 6 · Persistent shared logic | src/game.js stores milestones, inventory, past and partial attempts. Wrong actions give feedback. Each tape and the final dispatch are gated. No cross-session save is required. |
| 7 · Final puzzle | Key, line topology, failed inspection, rescue channel and sustained transmission unlock the only exit. Completion and restart are implemented. |
| 8–9 · Disclosure and hand-in | README lists technologies, original resources, AI assistance, installation and controls. The ZIP contains editable source, lockfile, tests, offline build, license, event guide, solutions and checklist. |
| 10–12 · Live defense and grading | Demonstrate the game, show movement and state, trace a log click and change the pulse pattern. The student gives the live explanation and identifies AI assistance. |

## Verification scope

- Automated Node tests cover the successful chain, early exit attempts, missing prerequisites, retries, tape state, safety checks and fresh state.
- Two complete playthroughs of the offline game in headless Edge used normal keyboard and mouse controls with screenshot feedback. All three tapes, dispatch and escape were completed in order. See [playtest notes](playtest.md).
- Final contrast and spacing changes were checked separately on the receiver, directory and route board. No blind first-time study or cross-browser performance benchmark was performed.

## Кратка подготовка за защита

1. Покажи заключената врата. Обясни защо проверката на stage не позволява прескачане на задачите.
2. Отвори дневника с I. Проследи едно натискане върху текста на бутон през фазите на прихващане и изплуване. Сравни target и currentTarget.
3. Покажи как Set пази натиснатите клавиши и как walk използва времето между кадрите. Обясни защо проверките по X и Z са отделни.
4. Смени pulse в src/game.js и демонстрирай как се променят сигналът и решението. Върни изходната стойност след демонстрацията.
5. Опиши как е използван OpenAI Codex и кои части от програмата си проверил лично.
