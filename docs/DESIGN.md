# Design notes

The mood is blue hour and cozy fog. These are the pieces the whole site is built from.
- `--ink`: #0d1412, the darkest background.
- `--forest`: #131d1a, section backgrounds.
- `--moss`: #24312c, lines and quiet fills.
- `--fog`: #e9ebe6, text on dark.
- `--mist`: #a9b4ae, quiet text on dark.
- `--paper`: #f1efe9, the light sections.
- `--paper-ink`: #17201d, text on paper.
- `--cedar`: #d0703f, the one warm accent: buttons and links.
- `--cedar-soft`: #e3956a, the accent on dark backgrounds.

## Type

- Instrument Serif for headlines, often with one italic phrase in cedar.
- Inter Tight for body text.
- JetBrains Mono, small and spaced out, for labels and eyebrows.

## Motion

One easing everywhere: `cubic-bezier(.2, .7, .1, 1)`, fast out and a long settle.

## Phones

At 760 px wide, or any screen taller than 6:5, every scene switches to a stacked layout: words first, then the picture, cropped around what you can click.

Every scene is checked at desktop, a tall window, and a 375 px phone before it ships. Phones are checked with the address bar showing and gone, and held sideways.

## Ending the page at night

The page starts at blue hour and ends at night: the logbook under a lamp, the street after dark, the Keeper asleep.

The ink in the logbook uses `mix-blend-mode: multiply`, so the paper's grain shows through the writing.

The sign on opening night is the only gold text on the site: the visitor's name, glowing.

The walkers are drawn, not photographed: a body, a head and a lantern glow, small enough to read as figures in the diorama.

The goodnight words sit under the picture, centred, as the last lines before the footer.

The Keeper's eyes are drawn at the size of the real eyes in the picture, about 13 pixels across, with the iris colours sampled from it. They pass through the same tone filter as the picture, so they never look brighter than the face.

The grey shops' signs use Cinzel, after Roman inscriptions: carved, a little ancient, and still easy to read.

The letters are cut, not painted: each is a groove, dark where the top wall is in shadow and lighter toward the bottom, with a thin bright line under it where the lower lip of the cut catches the light.

The header never covers the lighthouse: its buttons sit at the far right, in open sky past the weathervane. The picture itself is never moved or zoomed to make room.
