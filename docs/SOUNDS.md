# Sounds

Every sound is made in the browser with the Web Audio API in `sound.js`. There are no audio files. Sound stays off until the visitor turns it on, and the choice is saved.
- **clunk**: a lowpassed noise knock over a falling sine, for levers and switches.
- **hum**: two rising tones, the lamp warming up.
- **whoosh**: noise through a sweeping bandpass, for wind and curtains.
- **bell**: five sine partials with long decays, tuned like a ship's bell.
- **chime**: two short bells a fifth apart.
- **foghorn**: three detuned sawtooth tones through a lowpass, sagging at the end.
- **glass**: two light knuckle taps on a pane: a short bright ring over a soft knock. The workbench's round window uses it (the foghorn was too loud over the music).
- **clink**: a china cup on its saucer: a quick high ring, damped.
- **scratch**: a pencil writing: short strokes of filtered noise, each a little different (`dur` sets how long).
- **drip**: a drop of paint landing, a tiny rising tap.
- **tick**: six tiny highpassed clicks, a clock or a ruler.
- **page**: bandpassed noise with a 38 Hz flutter, paper or a pencil.
- **ruffle**: a run of quick, soft brushes of noise, then a small breath out; the sleeping Keeper's feathers.
- **hoot**: two falling sine notes with a little vibrato, the Keeper.
- **water**: soft lowpassed noise that swells and settles.
- **creak**: a sawtooth through a narrow bandpass with a 23 Hz wobble, a door or rope.
- **squeak**: three short falling sines, scissors.
- **pop**: one quick falling sine, a lid or a drop of paint.

## The sea

Under everything runs a bed of brown noise, lowpassed, swelling slowly at 0.11 Hz. Turning sound off fades it out and then suspends the audio context, so nothing keeps playing.

Each sound can be panned by where it was clicked (`x`), delayed and made quieter (`gain`).

## Rain on Main Street

A light hiss with scattered drops, baked into an eight-second stereo loop and filtered between 700 Hz and 5.2 kHz. It fades in the moment the fog over the street starts to lift and out once you walk through Wren's door. Kept very quiet on purpose (`rain(level)`).

## The workshop

At the workbench a small music box plays a slow tune in D (a two-phrase melody on a pentatonic scale, a low note every eight beats, a little turn at the end), and a clock ticks on the shelf. Notes are scheduled a fraction of a second ahead so they land on the beat. It plays while you're at the bench, softer with the lamp off, and carries on at the stage a little quieter, since it's the same room. Each scene asks for its own level (`workshop(level, who)`) and the music plays at the highest one, so handing over between them never drops a note.

Each tool's movement brings its own sounds, timed to it: the cup clinks as it leaves the saucer and again as it's set down; the pencil taps the bench, scratches while it writes, taps again; the jar chinks and each drop drips as it lands; the bulb ticks its glass on the wood; the scissors click shut on each snip.

## The box office

A slow waltz in F, three beats to the bar: a vibraphone melody with a gentle tremolo, a soft triangle bass on the first beat, two quiet chords after it, and a little lilt in the timing (`booth(level)`). It is the first music in a major key on the walk, brighter than the workshop's music box, and it plays only while the box office is on screen.

The ticket printing ticks once per line and chimes when it's complete; the coin clinks twice and rings the bell; the stamp clunks. Leaving, the ticket tears off (`tear`, a short dry crackle) and a `whoosh` carries it to the logbook.

## Which scene uses what

The last three scenes reuse the same sounds:
- **Logbook**: `softtype` for exactly as long as a question and its answer take to write, a line at a time (quiet, felt-key typing, never on the first page you arrive on), `chime` when a question is sent, `hoot`, `clunk` for the lamp.
- **The stage**: `whoosh` and `creak` as the curtain opens; a soft `scratch` as you type your address; `pop` for the SENT postmark and a `whoosh` as the envelope leaves; a `tick` every twelve hours and a `chime` as each lantern lights; a `whoosh` as it comes back, `page` as it opens, a `bell` when your first screen is up.
- **Opening night**: `tick` on the grey shops, `chime` on the sign, `hum` upstairs, `foghorn` from the lighthouse, `creak` and `bell` on the door.
- **Goodnight**: a quiet `hum` for the Keeper, `page` for the blanket, `clunk` when the lantern goes down.

## Always off on load

Sound starts off on every visit and every refresh. Browsers block sound until the first click anyway, so remembering "on" only made the button say on while nothing played.

## Opening day and goodnight
- **Breeze and birds** (`spring`): a 14-second loop of low wind and leaf rustle rising and falling on the same gusts, kept well under the birds. Four bird calls (two long whistles, a robin's ramble, chirps, a trill) come every few seconds from either side, never the same one twice in a row, and sometimes another bird answers. It fades in with the light as the passage opens, and out when you leave.
- **Snore** (`snore`): a soft breath out with a small whistle, then a purring breath in, timed to the owl's breathing in owl.js (a breath out every 4.6 seconds). It goes quiet for about 5 seconds when you bother the owl, and while its eye is open.
- Both average about as loud as the workshop's and the box office's music (around -40 dB at the output).
