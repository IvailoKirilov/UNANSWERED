# Технологии, ресурси и принос на AI

Текстът и сюжетът са адаптирани от предоставения UNANSWERED Story V6.2 BG. Основата е съществуващият HD проект UNANSWERED. Three.js 0.180.0 рисува триизмерното пространство, Vite 7.2.2 пакетира JavaScript, CSS, изображенията и звука. Лицензът на Three.js е в THREE-LICENSE.txt. Версиите са заключени в package-lock.json.

- OpenAI Codex / ChatGPT е използван за програмиране, моделиране чрез процедурна геометрия, адаптация на диалога, дизайн на пъзели, документиране и проверки с Node и Playwright в Edge.
- OpenAI ImageGen е използван за оригиналния пейзаж в src/relay.png. Той се вижда в менюто. Кадрите по време на игра се рисуват от Three.js.
- Българските реплики са локално синтезирани от предоставения текст чрез eSpeak NG (@echogarden/espeak-ng-emscripten 0.3.5) и кодирани чрез @breezystack/lamejs. В играта са вградени резултатните MP3 записи. Няма услуга за озвучаване по време на игра. Гласовете са синтетични и не имитират конкретни актьори.
- Дъждът, шумовете и тоновете са генерирани с Web Audio API. В src/wings.js са допълнителните помещения, шкафове, легло, количка, стол, камера и принтер.

## Фотографски ориентири за новата геометрия

Codex използва снимките за пропорции, детайли и разположение на частите. Геометрията е изградена в кода. Снимките не се разпространяват с играта.

- [Водач на плъзгаща врата](https://commons.wikimedia.org/wiki/File:Schiebet%C3%BCr_aus_Glas_-Glasprofi24.jpg) и [метален обков](https://commons.wikimedia.org/wiki/File:Blue_Sliding_Door_%28Closeup%29.jpg)
- [Флуоресцентна лампа](https://commons.wikimedia.org/wiki/File:18W_fluorescent_lamp.JPG), [вентил](https://commons.wikimedia.org/wiki/File:Valve.jpg) и [папка](https://commons.wikimedia.org/wiki/File:ANSI_ISO_C%2B%2B_WP.jpg)
- [Столове от 1975 г.](https://commons.wikimedia.org/wiki/File:Jobber_Chairs_designed_by_Charles_%26_Jane_Dillon%2C_1975.jpg), [матричен принтер](https://commons.wikimedia.org/wiki/File:Amstrad_DMP_3000.JPG) и [Mera D100-M](https://commons.wikimedia.org/wiki/File:D100-M_Mera_B%C5%82onie.jpg)
- [Рамо на чистачката](https://commons.wikimedia.org/wiki/File:Car_windshield_wiper_displayed.jpg) и [изглед през мокро стъкло](https://commons.wikimedia.org/wiki/File:Driving_through_heavy_rain_on_a_dimly_lit_road_with_blurred_visibility_and_windshield_wipers_in_action.jpg)

- [Бакелитов телефон](https://commons.wikimedia.org/wiki/File:QSMM_Office_Bakelite_telephone_3228.JPG), [слушалка](https://commons.wikimedia.org/wiki/File:Ascom_Eurit_30_-_handset-7850.jpg) и [стойка на камера](https://commons.wikimedia.org/wiki/File:Three_Surveillance_cameras.jpg)

## HD assets and rendering

## Station models

The station geometry is original and generated locally with Three.js. This edition replaces all thirteen previously imported model files. The models are editable JavaScript geometry. No Blender project or exported GLB is needed.

- src/workshop.js builds the Northline R–8 receiver, microphone, CV–14 television, clock, lamps, desk, ledgers, paper stack, wastebasket, shelving, field kit, fuel cans and cartons. Change a dimension in the relevant function to alter its mesh. The batch step combines fixed parts by material within each parent group. The dial, needle, hands and drawer retain independent transforms.
- A seeded wear texture controls surface roughness and fine relief on metal and resin. Bevels receive wear through vertex colour. Wood and painted steel use object-space UVs and the base maps below. The scales and clock face are drawn on canvas.
- src/models.js generates the survey print from an elevation field. Changing the print leaves the graph and clickable terminals in src/room.js intact.
- src/equipment.js and src/interface.js present the same game state on the equipment cards, records and pause screen. The overlays use native HTML and CSS.

The surface maps and forest panorama use [Poly Haven CC0 assets](https://polyhaven.com/license). Local copies are in src/maps.

## Surfaces and light

[Fine Grained Wood](https://polyhaven.com/a/fine_grained_wood), [Wood Floor Deck](https://polyhaven.com/a/wood_floor_deck), [Rusty Metal Sheet](https://polyhaven.com/a/rusty_metal_sheet) and [Plaster Stone Wall 01](https://polyhaven.com/a/plaster_stone_wall_01) use local 2K WebP colour, OpenGL normal and roughness maps. Packed ARM maps carry roughness in green. Sharp was used during asset preparation. The [Misty Pines](https://polyhaven.com/a/misty_pines) panorama by Greg Zaal was resized to 4096 pixels wide and tinted for night. Rain on the window uses a custom shader.

The room captures a local reflection cubemap on load. The wet window shader uses the room dimensions and camera position to project it. Three.js filters the same capture for roughness on metal, glazed ceramic and the CRT. The probe is static. A short screen-space ray adds current reflections on the wood floor and worktop, limited to visible surfaces.

The desk lamp and two overhead lights use cached shadow maps refreshed after state changes. The moon projects the blind slats into the room. A soft inspection light lifts the dark controls. In src/optics.js the camera depth buffer drives contact shadows, depth-aware filtering and mist. Highlights diffuse at three image sizes before tone mapping. Linear half-float colour and multisampling use available WebGL support. This is a real-time rasterized scene.

Original meshes include the recorder controls, switchgear, sockets, cable harnesses, enamel mug, coat, latches and safety cage. src/dressing.js generates the paperwork, calendar, desk details and service hardware. src/models.js batches the small fittings. The cloth, floor runner, stamps and panel markings use generated textures. No outside game assets were used. Vite embeds local assets into the offline build.

## Промени в hd/v6.2-polish

OpenAI Codex редактира кода на процедурните модели, камерата, обработката на гласа, интерфейса, тестовете и документацията по предоставените задание и сценарий. Новите детайли в src/details.js използват геометрия на Three.js. Огледът в src/inspect.js използва копие на обекта от сцената. Кривите на камерата са зададени в src/cinema.js. Обработката в src/audio.js се прилага при възпроизвеждане. Оригиналната библиотека src/voices.js и картите в src/maps са запазени. За проверките използвахме Node.js, Playwright и Chromium със SwiftShader. Сравнителните снимки са рендери на станцията от еднакви позиции, без меню и HUD.

## Източници за проверката

[Заданието](source/ASSIGNMENT.md) и [сценарият V6.2](source/STORY.md) са извлечения от предоставените DOCX документи без оригиналното оформление. [Снимките преди и след](verification.md) са създадени с tools/rooms.cjs в Chrome. При тази проверка Codex добави процедурни детайли, синхронизация на времето, сцени, тестове и демонстрацията на S-4. Не са генерирани нови гласове или изображения с AI.
