# Fogline Lit

The Fogline studio site, rebuilt as an interactive scene. The original site lives on in the `fogline` repo.

Plain HTML, CSS and JavaScript, with no build step. Serve the folder:

```bash
python3 -m http.server 4173
```

- The hero is one still picture (`art/lighthouse.webp`). Everything that moves is code on top of it:
  - fog you can wipe with the cursor (`scene.js`, a 2D canvas);
  - the lamp's turning beam, the owl's eyes and 14 clickable parts, each with a note from the Keeper.
- Scene 2, Main Street (`street.js`), uses `art/street.webp`. Six grey shops share one forgettable website; yours sits in the middle with the visitor's name chalked on its sign. Dragging its shutter up lights it from inside, and a memory test asks which shop was theirs.
- Scene 3, the cabinet (`cabinet.js`), uses `art/cabinet.webp`. Each of seven glass domes opens one of the live demo pages (the view leans in first). The eighth dome is empty, and its card takes the visitor's name.
- Scene 4, the workbench (`bench.js`), uses `art/workbench.webp`. Five tools are the five steps: the tea (we listen), the pencil writes the visitor's name on the sign (we draft), the paint pots colour the shop (we refine), the bulb lights its windows (we launch), the scissors update its window sign (we keep it sharp).
- Scene 5, the curtain (`curtain.js`), uses `art/curtain.webp`. Pull the tassel and the velvet parts (two drapes cut from the same picture); each of the five lanterns adds one part of a small page with the visitor's name on it.
- Scene 6, the ticket machine (`ticket.js`), uses `art/ticket-machine.webp`. The dial picks Landing, Flagship or Signature, turning the crank prints the itemized price line by line, the coin slot adds Care and the stamp reserves it in the visitor's name.
- Scene 7, the logbook (`logbook.js`), uses `art/logbook.webp`. Six paper tabs are six questions; each one writes its question and answer onto the pages in ink. The quill lets visitors write their own question into the contact form.
- Scene 8, opening night (`opening.js`), uses `art/opening-night.webp`. Little lantern-carriers walk the street at night and most of them turn in at the visitor's shop, whose sign carries their name in gold. The door opens the contact form.
- Scene 9, goodnight (`goodnight.js`), uses `art/goodnight.webp`. The Keeper asleep in its armchair at the end of the page. Turn the lantern down and the page says goodnight by name.
- `fog.js` is the shared fog: puffs drift in the picture's own coordinates, so the fog stays put however the picture is cropped.
- Sound is synthesised in the browser (`sound.js`), so there are no audio files. It stays off until the visitor turns it on.
- The business name typed into the hero is kept in `localStorage` (`fogline-name`), so later scenes can use it.
- The contact form posts to Web3Forms (`main.js`). Prices and terms are explained in [docs/PRICING.md](docs/PRICING.md).

More: [the clickable parts of every scene](docs/SCENES.md) and [the changelog](CHANGELOG.md).
Also: [sounds](docs/SOUNDS.md), [pictures](docs/ART.md), [design notes](docs/DESIGN.md) and [accessibility](docs/ACCESSIBILITY.md).
And: [how the prices add up](docs/PRICING.md), [how we write](docs/COPY.md), [keeping it fast](docs/PERFORMANCE.md) and [the testing checklist](docs/TESTING.md).
