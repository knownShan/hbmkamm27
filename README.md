# A Little World — Allyna Mae's 23rd Birthday

A responsive, interactive birthday website with a modern romantic editorial + dreamy storybook direction.

## Run it
1. Extract the ZIP.
2. Open `index.html` in a modern browser, or run it through VS Code Live Server.
3. No package installation is required.

## Build a single-file version with Python
Run:

```bash
python build.py
```

This creates `publish.html`, which bundles the HTML, CSS, JavaScript, and personal configuration into one file. Keep the `assets/` folder beside it if you use local photos.

## Add your photos
Put your images in the `assets/` folder and edit `config.js`.

Replace these example paths:
- `assets/allyna-portrait.jpg` — hero portrait
- `assets/our-photo.jpg` — final portrait/couple photo
- `assets/memory-01.jpg` through `assets/memory-04.jpg` — gallery photos

If you have not added photos yet, the site displays designed placeholders instead of broken-image icons.

## Personalize the messages
Open `config.js` and edit:
- `name`, `age`, and photo paths
- `objectMessages` — messages attached to the heart, rose, star, gift, and balloon
- `littleThings` — appreciation cards, notes, and optional alternate notes
- `memories` — image paths, labels, captions, and optional notes
- `letter` — each paragraph of the birthday letter
- `wishAfterMessage` — message shown after she makes a wish

## Interactive features
- Animated birthday welcome screen and entrance celebration
- Clickable heart, rose, star, gift, and balloon surprises
- Appreciation cards that unfold and can reveal alternate notes on revisit
- Responsive memory gallery with full-screen viewer, keyboard navigation, and captions
- 23-candle birthday cake with candle-blowing sound, extinguishing animation, and confetti
- Romantic letter reveal with replay button
- Final birthday dedication with an additional hidden message
- Original synthesized Web Audio music and sound effects (no external audio files)
- Music play/pause, mute, and volume control
- Scroll progress, chapter navigation, reduced-motion support

## Sound notes
Audio starts only after the visitor presses **Enter My Birthday World**, respecting browser autoplay restrictions. The opening click starts the original synthesized music by default. The visitor can pause it, mute it, or adjust the volume from the header. If the browser does not support Web Audio, the website remains usable without sound.

## Python and browser code
Python is used only for the optional single-file build. Real-time browser interactions and sound are handled by JavaScript and the Web Audio API; Python is not a browser dependency.
