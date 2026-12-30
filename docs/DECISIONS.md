# Decisions

Why Fogline Lit is built the way it is. Newest decisions at the bottom.

## One story per scene

Every scene tells one thing a visitor should remember about Fogline, and nothing else.

## Pictures, not 3D

Each scene is one painted picture with clickable parts on top. A WebGL scene was tried for the hero and dropped: heavier, slower on phones, and harder to make feel cozy.

## Blue hour

The whole site is set at blue hour and ends at night. One time of day keeps nine pictures looking like one place.

## The Keeper

A small owl appears in every scene. It gives notes instead of tooltips, which keeps the voice friendly.

## No build step

Plain HTML, CSS and JavaScript, served by GitHub Pages. Anyone can open a file and change it.

## Parts placed in picture pixels

Overlays are positioned in the picture's own pixels (1536 × 1024) and converted to percentages, so they stay on target at every size.

## Cover, then nudge

Each picture covers its stage; `--ax` and `--ay` choose which part stays in view when the screen is narrower than the picture.

## The visitor's name travels

The business name typed in the hero is reused by later scenes: the sign, the cabinet card, the ticket stamp, the goodnight.

## The name stays in the browser

It is kept in `localStorage` and never sent anywhere until the visitor sends the form.

## Sound off by default

Sound starts only when the visitor turns it on, and every sound is made in the browser, so there are no audio files.

## Notes, not modals

Clicking a part shows a small speech bubble that fades on its own. Nothing blocks the page.

## Every part is a button

Clickable parts are real buttons with names, so the keyboard and screen readers reach them.

## The FAQ stays as text

The logbook shows six questions, but the full FAQ stays below it as plain text for anyone who skips the scene.

## Prices in the open

The ticket machine prints the real itemized price. Hiding prices behind a call was the first thing visitors said they disliked.

## Two ways to every action

Anything a scene does (open the form, see a demo) can also be done with an ordinary link.

## Reduced motion is respected

With reduced motion on, nothing drifts, walks or loops; clicks still work.

## Phones get their own framing

On phones each stage gets a set height and its own `--ax`/`--ay`, chosen so the important part of the picture is in view.

## Two sizes per picture

Every picture ships full size and at 1024 pixels wide, picked with `srcset`.

## WebP at quality 82–86

Good enough that the paint texture survives, small enough to load fast.

## One shared tone

All pictures get the same mild CSS filter so ones made on different days sit together.

## Cut-outs come last

Moving parts cut from the pictures are saved for one batch at the end, so the scenes could be built and checked first.

## The page ends quietly

The last scene is the Keeper asleep. No last push to buy.

## Notes stay three seconds

Every bubble in every scene stays three seconds. Long enough to read, short enough to keep clicking.

## The head turns, not just the eyes

Eyes alone looked painted on. The head is cut from the picture and turns a few degrees toward the cursor, which reads as alive.

- The tag `snapshot-before-film` keeps the site exactly as it was before the film rebuild (scroll-driven chapters, transitions and clips).

## Scroll runs the steps
Scenes that teach a sequence (Main Street's five fixes, the cabinet's names, the workbench's five tools) hold still and let the scroll run it, one step at a time, with a numbered panel. Clicking still works and jumps to the step. Scrolling back undoes it, so the visitor is never lost.

## Live scenes in between
A move from one scene to the next uses the scenes themselves, sliding or lifting, never a still picture of them. Pictures in the chain sections are kept only to tell the flying card where to start and land.

## Tools cut from the picture, not drawn again
The workbench tools move by lifting copies cut from the picture itself along their outlines, so they keep the painting's light and grain. The spot a tool leaves is covered with what lies beside it (wall, bench, the saucer's well), so nothing is ever in two places. A video would have fixed the timing to the scroll and doubled the download.

## The stage shows the offer, not a page
The stage used to build a made-up page with prices and reviews. It now shows the offer itself, the one thing this scene claims: your address goes out, 72 hours pass, your first screen comes back, free. The five things every page needs live on Main Street, where they're shown being done.

## The lanterns are the clock
"72 hours" is easy to read past. On the stage you scroll through them: the hours count, the painted sky turns three times, and the five lanterns the theatre already had light one by one. The picture didn't change; its lanterns got a job.

## What you type is never lost
The web address typed on the stage is written on the envelope, remembered on this device, and put in the form's website field. The button below it goes to the form with "Free first screen" already picked. Nobody types the same thing twice.

## Pricing sits just before the form
The box office now prints both tickets in full, so the pricing cards right after it said the same thing twice. They moved down to just above the sign-up form, where someone deciding wants the comparison. The box office's "What each ticket includes" link goes there.

## The box office is a scene you scroll, not a panel you click
Every other scene runs on scroll; the box office was the one place you had to find the crank. Now scrolling picks the plan, prints, adds Care and stamps, and the crank turns with it. You can still click and drag everything.

## Opening day arrives live
The passage out of the logbook used to end on a picture of the street, swapped for the real one as it landed, so it looked like a photo coming to life. Now opening.js holds the live street to the screen from before the light covers the logbook, and the light clears onto petals already falling. The people's shadows are drawn once, not blurred on every frame.

## Glides: a passage that plays itself
Every passage between two scenes now does this, except opening day → goodnight, which stays a plain scroll. Three of them are only part of a scene (into the lamp, the fog before Main Street, through the café door), so they are listed by start and end point in `PARTS` in glide.js. The repairs, the domes and the bench steps still follow the visitor's own scroll: that's the story, and they set its pace. The beam's four lines don't: there is nothing to do there but read, so going down one push plays them all, each staying about a second once it's written, and carries on to Main Street (`LINES` in glide.js). Scrolling up stops it at any point, and going back up the lines are scrolled by hand. Links and numbered steps never start a glide.

Pausing halfway through a passage left the visitor between two scenes, with the next headline not yet in. A passage marked `data-glide` now plays itself once you scroll into it: down to where the next scene has landed, or back up to the end of the one before, holding the wheel while it runs (glide.js). It's on stage → box office (2.6s) and box office → logbook (3s), which stops once the logbook's headline is in; if it works, the other passages get it too, each with its own length. Remove the attribute to undo.

Pacing: after a glide lands, the wheel is held a little over a second, so the scene has a moment before the next scroll moves anything. Logbook → opening day also has `data-glide-wait`: the first push down is caught before the page moves, the logbook's words fade over about a second, and then the passage plays. The logbook's words come in at 80% of the slide in (`data-arrive`) rather than after it. Opening day → goodnight has no passage at all, just a scroll.

## A resized window keeps your place
Every scene is so many windows tall, while the browser only remembers a number of pixels, so resizing used to land you in another scene. keep.js notes which scene you're in and how far through it, and puts you back there after a resize. If the new layout has no passages (narrow windows, phones), you land on the nearer scene. Glides measure themselves in passage lengths, not pixels, so one resized halfway still lands right.

## The owl moves without video
owl.js redraws the owl's part of the still picture in WebGL, bent a little each frame, so it can answer the hand that touches it, which a video can't. It stays in its place and does only what a perched owl does. The smaller owls work the same way (perch.js), one canvas drawing for all of them, and each does a single thing that belongs to its scene, so they add life without competing with it. It draws only while on screen; with reduced motion nothing moves, and without WebGL the still picture shows.

## Signing up happens at the box office
The stage shows what happens, the box office what it costs, so that's where people decide: the plan comparison is step 1 there, and stamping the ticket is the order form. The logbook comes after, for people still deciding, and links back. Opening night becomes a payoff with nothing to fill in.

## Coming back out of the lamp
Going back up to the lighthouse used to stall on the first line, rush the whole pull-back, and crawl in, with a freeze as the scene was drawn for the first time at seven times its size. Now the pull-back has its own pacing (`back` in glide.js), the scene is made ready at its normal size while the gold light still covers it, and the lamp's glow is a layer of its own, so the painting isn't redrawn on every frame.

## Pinned scenes are as tall as the tallest phone screen
Safari's address bar slides away as you scroll, and the screen grows by about 80 pixels. Scenes sized for the smaller screen (`100svh`) left a strip of bare page under them. On phones they are now `100lvh`, and `--bar` is the part the address bar can cover, so nothing that matters is put there. `dvh` was not used: it changes while you scroll, and the scene would shift under your thumb.

## The logbook is a list on phones
At phone size the book's tabs are about 29 by 19 pixels and its writing about 7. The book stays as the picture, and still writes the answer, but the questions are listed under it at a size you can tap and read.

## Three plans on one paper
A third plan, Signature, stands beside Landing and Flagship. The comparison stayed one sheet of paper, with a column each, so the difference can still be read in one look. On phones the labels moved above their rows, because a fourth column left about nine letters a line.

## The dial names only the plan it points at
Two names fitted under the needle; three would have been too small to read on a phone. The needle has three places, and the name and price under it change with it.

## The ticket says when it is paid
The price is the moment people ask "all of it, now?", so the answer is printed right under the total: 25% once you love the first screen, the rest when it's finished.
