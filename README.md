# Fogline Lit

The Fogline studio site, rebuilt as an interactive scene. The original site lives on in the `fogline` repo.

Plain HTML, CSS and JavaScript, with no build step. Serve the folder:

```bash
python3 -m http.server 4173
```

- The hero is one still picture (`art/lighthouse.webp`). Everything that moves is code on top of it:
  - fog you can wipe with the cursor (`scene.js`, a 2D canvas);
  - the lamp's turning beam, the owl's eyes and 14 clickable parts, each with a note from the Keeper.
- Sound is synthesised in the browser (`sound.js`), so there are no audio files. It stays off until the visitor turns it on.
- The business name typed into the hero is kept in `localStorage` (`fogline-name`), so later scenes can use it.
- The contact form posts to FormSubmit (formsubmit.co). Prices, the Care fee and the guarantees are drafts.
