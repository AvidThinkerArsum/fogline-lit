# Glossary

Words used across the code and docs.

- **Scene**: one section of the page built around one picture.
- **Stage**: the box that holds a scene's picture and its parts (`.stage`).
- **Stage box**: the picture-sized box inside the stage, cover-sized (`.stage-box`).
- **Part**: a clickable area on a picture, drawn as an invisible button (`.sc-hit`).
- **Note**: the speech bubble a part shows when clicked.
- **The Keeper**: the owl. Appears in every scene.
- **Grey shops**: the six forgettable neighbours on Main Street.
- **Your shop**: the lit shop in the middle, which carries the visitor's name.
- **Cut-out**: a tool copied out of a scene's picture along its outline so it can move (`.bench-move`).
- **Patch**: what's drawn over the spot a cut-out leaves, cloned from just beside it.
- **Hold**: a scene's pinned screen fixed in place while a pass moves it (`.held`), so it can slide in or out live.
- **The set**: the painted backdrop inside the theatre's opening, behind the velvet (`.cur-set`): sky, sun, moon, hills, and the envelope.
- **The envelope**: what carries the visitor's address out and their first screen back (`.letter`).
- **Landing**: the one-page plan.
- **Flagship**: the middle plan: up to five pages and an interactive centerpiece.
- **Signature**: the largest plan: up to ten pages, told scene by scene. One at a time.
- **Care**: the monthly plan that keeps a page up to date.
- **`--s`**: the scale of the stage box: its width divided by 1536.
- **`--ax` / `--ay`**: which part of a picture stays in view when it is cropped.
- **Blue hour**: the time just after sunset that every picture is set in.
- **Sky patch**: the bit of painted sky behind the Keeper's head (`owl-sky.png`).
- **Cinzel**: the carved-capitals typeface on the grey shops' signs.
- **Held**: a scene's pin taken out of the page (`position: fixed`) while a passage slides it, so the live scene moves with the passage instead of a picture of it.
- **Waltz**: the box office's music (`booth`).
- **Glide**: a passage that plays itself through once you scroll into it (`data-glide="seconds"`, or a line in `PARTS` in glide.js when it is only part of a scene).
- **--bar**: on phones, the bottom part of a pinned scene that the address bar can cover (`100lvh - 100svh`).
