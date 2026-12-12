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

## The last three scenes

- The opening night canvas only draws while the scene is on screen, and stops entirely with reduced motion.
- Its resolution is capped at twice the screen's pixels.
- The Z's are made only while the goodnight scene is visible, and each removes itself.
- All three pictures load lazily, with a 1024-pixel version for phones.
- No new libraries: three small scripts, about 3 KB each compressed.
