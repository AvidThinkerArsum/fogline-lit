# Keeping it fast

- No build step and no framework: plain HTML, CSS and JavaScript.
- Each scene picture ships at two sizes, and phones get the 1024 one.
- Pictures below the first screen load lazily.
- Fog is a small canvas of soft sprites, not a full-screen shader.
- Sounds are made in the browser, so there are no audio files to download.
- Animations use transform and opacity, which the browser can move cheaply.
- Scene scripts only add buttons once, from a list, when the page loads.
- Overlays are placed in percent of the picture, so nothing is measured on every frame.
- The target: the first screen readable in under two seconds on a phone.

## Moving rooms
- The rain on Main Street, the dust in the cabinet and the dust at the workbench are each one small canvas that only draws while its scene is on screen.
- Splashes are capped at a few hundred at once and reuse the drops.
- Steam, the lamp and the lighthouse beam are CSS animations on transform and opacity.
- The workshop music is scheduled in short batches and stops scheduling once you leave the bench.
- The workbench tools are cut out once, when the bench comes near, from a plain copy of the full picture. Their canvas draws only while a tool is moving and is cleared after, so a still bench costs nothing.
- The stage's sky, sun, moon and envelope are CSS; the scroll only sets a few classes and two numbers, and only when they change.
- The flying drawing between the bench and the stage is a copy of the live drawing's elements, made once as the pass begins; no extra picture is downloaded for it.

## The last three scenes

- The opening night canvas only draws while the scene is on screen, and stops entirely with reduced motion.
- Its resolution is capped at twice the screen's pixels.
- The Z's are made only while the goodnight scene is visible, and each removes itself.
- All three pictures load lazily, with a 1024-pixel version for phones.
- No new libraries: three small scripts, about 3 KB each compressed.
- On phones the beam is ten screens long instead of thirteen, so a thumb gets through it sooner.
