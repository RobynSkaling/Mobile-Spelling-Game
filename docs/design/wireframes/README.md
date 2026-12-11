# UI Redesign Wireframes: "Honey Pop"

These are the approved redesign wireframes (December 2026), saved here so the originals stay under version control. Epics 41 and 42 in the roadmap build them into the app.

- **Live, editable version:** the "Mama Bear's Spelling Bee — UI Redesign Wireframes" canvas on claude.ai (private to the product owner): https://claude.ai/artifact/7qjTHjLr1JK91zMSpB4DMA
- **This folder is the frozen copy** of that canvas as of 2026-12-11 (canvas version `1797025308-a5b5`). If the canvas changes later, copy it here again and commit, so git shows what changed.

## What's here

| File | What it is |
|---|---|
| `screens/00-style-guide.png` | The style guide: colours (core, light tones, accents, ombres, sticker-tile rule), type, building blocks |
| `screens/01-home.png` | Home: game carousel, coloured challenge switch, Stickers and Final Test pills, green Grown-ups tab |
| `screens/02-home-grownups-drawer.png` | Home with the grown-ups drawer pulled up (approved) |
| `screens/03-honey-pot-flick.png` | Honey Pot Flick game screen, with the music on/off button |
| `screens/04-bee-line.png` | Bee Line game screen (music shown off) |
| `screens/05-sticker-earned.png` | Sticker earned celebration, vivid violet to sky (approved; Epic 43) |
| `screens/06-sticker-album.png` | Sticker Album: "All" tab, scrolling tabs and stickers, sticker colour rule |
| `screens/07-parent-view.png` | Parent View |
| `screens/08-family-unlock.png` | Family unlock |
| `source/*.dc.html`, `source/canvas.json` | The canvas source. Each board is a plain HTML file you can open in a browser (fonts load from Google Fonts). `canvas.json` is the board layout. |

## Key rules from the review

- **No plain white or grey screens.** Every screen fades between two light tones, mostly honey, sky and leaf. White is for cards on top.
- **Colours come only from the style guide.** Drawings may use in-between shades.
- **Sticker tiles:** Sky = everyday, Honey = holiday, Violet = mystery, Peach = Rare Mystery. Names use the darker shade of the tile colour.
- **Home splits kids and grown-ups:** kid things at the top (Stickers, How to play), grown-up things in a pull-up drawer at the bottom behind the PIN. The bottom tab bar is gone.
- **Games are a swipe row** of same-size picture cards, so new games slot in later.

## Decided after the review (2026-12-11)

- **The fourth challenge is labelled "Wild!!"** on screen ("Impossible!!" was too long for the switch). Inside the app the mode keeps its existing id, `impossible`, so no saved data changes.
- **The Final Test ombre is Violet, Sky, Peach**, so it differs from the green Grown-ups tab and the spare Meadow ombre.

## Not drawn yet

Word Lists, How to play, Who's playing, child setup, the PIN screen and the Final Test screen. Epic 42 draws these in the same style before building them.
