# Pictures

Every scene is one picture, 1536×1024, saved as WebP at two sizes (full and 1024 wide). Overlays are placed in percent of the picture, so they stay put at any screen size.
- `lighthouse.webp`: Scene 1. The lighthouse at blue hour, the town across the bay, the Keeper on the gallery.
- `street.webp`: Scene 2. Main Street at 6:40 pm: six grey shops and one with its shutter down.
- `street-lit-shop.webp`: Scene 2. The same shop lit, with feathered edges, laid over the street when the shutter opens. Also the first screen that comes back on the stage.
- `street-window.webp`: Scene 2. The shop window behind the shutter.
- `street-shutter.webp`: Scene 2. The shutter itself, which slides up.
- `card-1.webp to card-6.webp`: Scene 2. The six grey shop cards in the memory test.
- `card-yours.webp`: Scene 2. The visitor's card in the memory test, with their name on the sign.
- `cabinet.webp`: Scene 3. The display cabinet: seven domes with the demo pages and one empty dome.
- `workbench.webp`: Scene 5. The workbench, with a pencil drawing of a shop and five tools. Its tools are cut from this file at full size, so a new version of the picture needs the outlines in `bench.js` checked.
- `curtain.webp`: Scene 6. The puppet theatre with its velvet curtain and five lanterns. The set inside its opening (sky, envelope, first screen) is drawn in code.

The pictures are toned down slightly in CSS (`saturate(.82) hue-rotate(-10deg) brightness(.94)`) so they sit together. Anything cut from a picture, like the curtain's drapes, gets the same filter.
- `logbook.webp`: Scene 7. An open leather logbook with six paper tabs, the brass lamp, the quill and the owl.
- `opening-day.webp`: Scene 8. Main Street on a bright spring morning, cherry trees in blossom, a ribbon across your shop door and a line waiting. Made with the OpenAI image model from the old night picture, keeping the same framing.
- `opening-day-open.webp`: the same street with nobody waiting, no ribbon and the door open, shown where the people stood once they move.
- `opening-day-people.webp`: a matte of the queue, the people on flat green, made by the image model from a close-up crop (picture x 330–870, y 640–1000, cropped again to the people). Only its outline is used.
- `opening-night.webp`: the old night version, no longer used.
- `goodnight.webp`: Scene 9. The owl asleep in a green armchair under a knitted blanket, a lantern on the side table.
- `goodnight-eye.webp`: the same face with the eye open (picture x 605.3, y 220.2, 154.4 × 115.8), made by the image model from a close-up of the head, its colours matched back to the original.
- `goodnight-mask.webp`: which parts move (picture x 430, y 80, 520 × 740). Red: feathers that may lift, leaving out the eyes and beak. Green: everything that breathes, blanket included.

The logbook's writing sits on the pages through a CSS `matrix()` skew per page, measured from the page corners in the picture, so the ink follows the paper's perspective.
- `owl-head.png`: the Keeper's head cut from `lighthouse.webp` (972, 208, 94 × 82), fading out at the neck.
- `owl-sky.png`: the sky painted in behind the head, so the head can turn without showing the original underneath.

The head was cut by colour: anything not sky blue, joined to the face, inside the box. The sky behind it is blended row by row from the sky on either side, then softened.
- `lamp-front`: Scene 2. A piece of `street.webp` clipped to the lantern, laid over the third sign so the lamp stays in front.
- `velvet.svg`: the box office curtain. Seventeen folds of uneven widths, gently bent by a displacement filter, each ending in a scalloped hem. The pelmet swags and the gold fringe are CSS on top.
- `keeper-*.webp`: one for each small owl that turns, leans or hops. Left half: the background filled in behind it, from the colours around it. Right half: its outline (red), and the outline plus a few pixels (green). Traced by hand and tightened by colour. If a scene's picture changes, its file has to be made again.

## The lighthouse's moving parts
- `lighthouse-clock.webp`: the clock's face with its painted hands cleared; the hands are drawn in index.html and turned in scene.js.
- `lighthouse-lever.webp`: the lever's arm, cut from the picture. It turns about the hub at 1220.9, 329.9.
- `lighthouse-behind.webp`: what is behind the arm, drawn by the image model from a close-up and matched in colour.
If the lighthouse picture changes, all three have to be made again.
