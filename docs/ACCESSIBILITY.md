# Accessibility

- Every clickable part is a real `<button>` with an `aria-label`, so it can be reached with the keyboard.
- Keyboard focus shows a cedar outline.
- The Keeper's notes are a `role="status"` region, so screen readers hear them.
- Every scene picture has a full description in its `alt` text.
- Overlays that only decorate are `aria-hidden`.
- Sound is off by default and never starts on its own.
- `prefers-reduced-motion` skips the lean-ins and the letter effects.
- The business name box is a labelled form field with a length limit.
- Nothing needs a hover: every label also works on tap.
- Text over pictures sits on a solid or blurred panel for contrast.

## The workbench
- The bulb and the paint pots report their state with `aria-pressed`.
- The step panel's numbered steps are buttons that take you to each step; the line under them is a live region.
- With reduced motion, the bench shows the finished page at once: no pinning, steam, beam or flicker, and the tools stay where they lie.
- The moving tools are drawn on a canvas hidden from screen readers; the buttons over them are unchanged.

## The stage
- The envelope, the sky and the lanterns are hidden from screen readers; the same story is told in words by the three numbered steps, which are buttons that take you to each step.
- The address field has a visible label, and what's typed there is carried into the form, so nobody types it twice.
- The tassel opens with Enter or Space as well as a pull.
- With reduced motion there is no pinning and no journey: the curtain is open, all five lanterns are lit and the first screen is up.

## The last three scenes

- Every logbook tab is a button whose label is the whole question, so a screen reader hears the question, not "AI?".
- The quill's page is a labelled text box, and the questions also live as plain text in the FAQ below.
- The opening night walkers are drawn on a canvas hidden from screen readers; the counter is a live region instead.
- With reduced motion on, the walkers and the drifting Z's don't run at all.
- The door and the goodnight link both go to the same contact form, so neither is the only way there.
- The goodnight heading changes in place, so it stays readable as a heading.
- The box office's four steps are buttons, and the ticket is a live region, so a screen reader hears each line as it prints.
- With reduced motion the box office shows the finished, stamped ticket straight away and no passage runs.
- On phones the logbook lists its questions as plain buttons under the book, each saying whether it is open.
