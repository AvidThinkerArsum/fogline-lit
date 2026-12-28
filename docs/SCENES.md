# Scenes and their clickable parts

Every scene is one picture with buttons laid over it, placed in % of the 1536×1024 picture. This is the list of what each one does.

To add a part: give it a box `[x, y, w, h]` in picture pixels, a label, and what it does when clicked. Each scene script builds the buttons from its own list.

## Scene 1 · The lighthouse

- **Lamp lever**: Swings over to the left to light the lamp, and back to the right to put it out; the light catches as the arm lands. The beam, the window glows and the lens all follow it, and the choice is remembered.
- **The lens**: Spins the beam once round with a flash.
- **Bell**: Rings the bell. The Keeper reminds you that a bell is how people remember a place.
- **Foghorn**: Sounds the horn and pushes the fog back for a moment.
- **Weathervane**: Turns the wind and sends a gust through the fog.
- **The Keeper**: The owl. Its eyes follow the cursor and blink; click it for a hint about what's left to find.
- **Clock**: Shows the visitor’s own local time, with a second hand; clicking it says the time.
- **Logbook**: Lists what the visitor has found so far.
- **Mooring rope**: A small creak and a note about staying tied to one idea.
- **Door**: Opens onto the contact form.
- **Window**: Lights the keeper's room.
- **Porch lamp**: Flickers on, a small warm light by the door.
- **Rowboat**: Ripples spread on the water under it.
- **The town**: Town lights come on one by one across the bay.

## Scene 2 · Main Street

- **Grey shop 1**: Knock and the shop answers with a forgettable line. Its sign just says Welcome to our website.
- **Grey shop 2**: Another grey sign, another line nobody remembers.
- **Grey shop 3**: The third grey shop. The jokes rotate on each knock.
- **Grey shop 4**: The fourth grey shop, across the street.
- **Grey shop 5**: The fifth grey shop.
- **Grey shop 6**: The sixth grey shop. Six in all, so yours stands out.
- **Shutter**: Drag it up, or tap it. Past 30% it opens and your shop lights up.
- **Your sign**: Carries the visitor's business name, or Your shop.
- **Door**: A note about what happens once someone walks in.
- **The Keeper**: Explains the memory test that follows.

## Scene 3 · The cabinet

- **Ondine dome**: Leans in, then opens the Ondine watchmaker page.
- **Vauclère dome**: Leans in, then opens the Vauclère automaker page.
- **Vesper dome**: Leans in, then opens the Vesper retreat page.
- **Longlight dome**: Leans in, then opens the Longlight wedding barn page.
- **Thornfield dome**: Leans in, then opens the Thornfield venue page.
- **Halden dome**: Leans in, then opens the Halden landscaping page.
- **Fernwright dome**: Leans in, then opens the Fernwright remodeling page.
- **Empty dome**: Shows the visitor's name on the card, and the first-five-clients offer.
- **Cabinet lamp**: Switches the cabinet dark: same pages, nobody can see them.
- **The Keeper**: A note that every page in the cabinet is real and clickable.
- **Cabinet door**: A creak and a note: nothing in here is a mock-up.
- **Window**: Blue hour, the time we like to ship.

## Scene 4 · The workbench

Scrolling runs the five steps (the panel shows which, and a tally keeps your time at 30 minutes while ours grows). Clicking a tool jumps to its step.
- **Tea**: Step 1, yours: the 30-minute call. The cup is picked up for a sip and set back down; notes from the call appear on a card beside it.
- **Pencil**: Step 2, we write it: the pencil lifts off the bench, goes up to the drawing and writes the visitor's name on the sign, then comes back.
- **Rust, blue, green paint**: Step 3, we design it: the jar rocks in its tray, three drops fly onto the awning and the colour sweeps on; any pot changes it, as often as you like.
- **Bulb**: Step 4, we launch it: the bulb rocks and the shop windows light. Click it any time to switch the lights on and off.
- **Scissors**: Step 5, we keep it sharp: the scissors snip twice and the sign hanging in the window swaps.
- **Lamp**: Turns the bench lamp off and on (the music box plays softer in the dark).
- **The Keeper**: Sits on the thread spool: every page is stitched by hand.
- **Round window**: The lighthouse from the top of the page; its beam passes now and then. Clicking knocks softly on the glass.
- **Set square**: A note about the grid under every page.
- **Brushes**: Points back at the paint pots that work.
- **Ruler**: Measured twice: under two seconds to load on a phone.
- **Leaving**: the finished drawing lifts off the easel and is carried to the stage; a blank sheet stays, ready for the next one.

## Scene 6 · The stage

The scroll runs the show, in three steps; the numbered steps on the left jump to each.
- **Arriving**: the drawing from the workbench slides in behind the theatre, behind its left post, and is gone; the velvet stays shut.
- **The velvet**: parts with the scroll through step 1, so you watch it draw apart. The two drapes are cut from the same picture and gather to the sides. Closed, they breathe a little.
- **Tassel**: drag it down, or tap it, and the velvet draws apart slowly on its own.
- **Lamp**: switches the lamp over the theatre off and on. Off, the room goes dark; the stage's lanterns and the Keeper's light stay.
- **Leaving**: the passage to the box office plays itself (see "Glides" in docs/DECISIONS.md).
- **The envelope**: step 1, your web address is written on it as you type it in the field on the left. Step 2, it's stamped SENT and goes out stage left. Step 3, it comes back from the right stamped FREE, opens, and your new first screen comes out with your address in its bar.
- **The painted sky**: while the 72 hours run, it turns from dusk to night to day three times, with the moon and the sun crossing it.
- **The lanterns**: the clock. One lights for every 14 hours or so; all five lit, and it's ready.
- **The Keeper**: says something different at each step.

## Scene 6 · The ticket machine

Scrolling runs it in four steps: pick a plan, watch it print (the crank turns once for every line), add Care (a coin drops in the slot), stamp it. The three tabs on the ticket switch plans at any time.

- **Pick a plan**: the paper shows the three plans side by side (pages, words, pictures, motion, brand, hook-ups, Care); the picked one is in dark ink. Clicking a column's name picks it.
- **Stamp it**: the column becomes the order form (this is the site's only contact form now), with the plan on the ticket already chosen. Sending it brings the stamp down: Reserved. Every "Start your page" link on the site comes here.

- **Dial**: click to step through Landing, Flagship and Signature. The needle swings, and the name and price under it change; a new plan starts a new ticket.
- **Crank**: drag it round to move through the printing (one turn, one line). A click goes to the next step.
- **Bell**: a note linking to the logbook, for questions before buying.
- **Paper strip**: the picture's own curl of paper, carried on as the ticket prints: along the counter, over its edge and down its front, in shadow there, with faint lines of type and the stamp near its end.
- **Leaving**: the stamped ticket rises out of the column and stays in front of the machine; the box office slides away with it, and the logbook comes in.
- **Ticket**: the readable copy beside the machine, line for line the same as the pricing section.
- **Bulb**: glows while the machine prints.
- **Coin slot**: adds or removes Care, $95 a month; the coin drops in. With Flagship and Signature the ticket says how much of it is included.
- **Stamp**: once the ticket is printed, opens the order form.

On phones and with reduced motion the scene isn't pinned: it prints by itself once it's in view (with reduced motion it simply shows the finished ticket).
- **Card slot**: a note for a different budget, linking to the form.
- **The Keeper**: a note about agency prices.
- **Lamp**: turns the lamp off: the prices are still there in the dark.

## Scene 7 · The logbook

Six paper tabs stick out of the right-hand page. Each is one question; clicking it types the question on the left page and then the answer on the right, a line at a time, left to right; the longer answer types quicker.
- **AI?**: "Made with AI. Won't it look generic?"
- **Time**: how long it takes.
- **You**: what the business needs to give us.
- **Unsure**: what happens if they don't like it.
- **Own**: who owns the site.
- **Care**: what "any update" covers.
- **Quill**: opens a lined page for the visitor's own question. "Send it with your note" adds it to the message box of the contact form and scrolls there.
- **The Keeper**: the seventh question, about working outside Seattle.
- **Lamp**: dims the desk. The quill still works.
- **Window**: a note that it's dark already.
- **The writing** is pressed into the paper, not printed on it: rough pen edges, uneven ink, a shadow inside each stroke on the lamp's side and a lit lip on the other. It's one SVG filter (`#logPress` in index.html), scaled with the picture by logbook.js; the tab labels, too small for it, get the same light from a text shadow. Lamp off, the lit lip goes and the ink darkens.
- **Old logbooks**: a note about the question everyone really asks.

## Scene 8 · Opening day

The street from scene 2 on a bright spring morning, cherry trees in blossom at both ends. The six grey shops stand empty; yours, in the middle, has a red ribbon across its door and a line of townspeople waiting.
- **Ribbon**: yours to cut; it never cuts itself. After a few seconds the Keeper points at it, and the first scroll on past an uncut ribbon is held once with a nudge. The ribbon falls away, the door swings open, a puff of petals goes up, and the line starts filing in: the one at the front steps into the doorway, turns left and is gone behind the door frame, and everyone shuffles up. The line runs off the left edge of the street, so newcomers walk in from there. The counter keeps the tally.
- **The people and the door** are the picture's own. `opening-day-open.webp` is the same street with nobody waiting and the door open, painted in where they stood. `opening-day-people.webp` is the queue on flat green: it only marks where each person is, down to their soles, and the scene takes their pixels from the picture itself (opening.js).
- **Cherry trees**: petals drift down all the time, land on the cobbles and fade. Click a tree and it shakes, and lets go of a flurry.
- **Grey shops**: each shows the line its website opens with. Nobody queues there.
- **Sign**: carries the visitor's name in gold, or Your shop.
- **Upstairs window**: a warmer glow, someone home.
- **Lamppost**: turns the lamp off. It's daytime; they'd find yours anyway.
- **The Keeper**: says how many came in so far.
- **Lighthouse**: flashes once, a callback to the first scene.
- **Door, once open**: a creak and a bell, and a link to the box office form.

No form here: signing up is at the box office. Goodnight follows as a plain scroll, no passage.

## Scene 9 · Goodnight

The last scene before the footer: the Keeper asleep in its armchair. It breathes while the scene is on screen, and a Z drifts up as each breath goes out.
- **The Keeper**: stroke it and the feathers lift under your hand, then settle. Click it and the whole coat ruffles, a couple of feathers float down, and it mumbles a line. Every fourth bother, one eye opens instead, looks at your cursor, and closes again.
- **Ears**: each one flicks.
- **Blanket**: tucked in.
- **Lantern**: turns it down. The room dims and the heading becomes "Goodnight, <name>."
- **Start your page**: the last link on the page, back up to the form.

Plain-text versions of the logbook's questions are in [FAQ.md](FAQ.md).

In the first scene the Keeper's whole head turns a little toward the cursor, as well as its eyes.

## The Keeper, scene by scene

Every owl breathes and blinks, stays where it's perched, and does one thing (perch.js):
- **Lighthouse**: ruffles its feathers when clicked; its head already follows the cursor.
- **Main Street**: turns to watch each thing being fixed.
- **Cabinet**: looks down at the dome that lights up, or the one you're pointing at.
- **Workbench**: wobbles on its spool of thread once when you arrive, and whenever you click it.
- **Stage**: lifts its lantern when the curtain opens, when the page is shown, and when clicked.
- **Box office**: nods when the ticket is stamped, and when clicked.
- **Logbook**: leans over to read the answer being written, and stays longer when you take the quill.
- **Opening day**: hops when the ribbon is cut; before that, clicking it makes it look at the ribbon.
