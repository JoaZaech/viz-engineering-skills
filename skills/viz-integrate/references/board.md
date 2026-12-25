# The board

The persona's own dashboard: a view in the menu made of the charts they pinned. Read this only when [SKILL.md step 3](../SKILL.md#3-plan-agree-build) calls for one. A lone card, panel or alert has none.

## Behaviour

- **Each chart pins by itself**, from the same control in every panel header, pressed while that chart with those settings is on the board.
- **A pin is the live chart**, drawn by the component that draws it on its view, opening with the period and settings it was pinned with.
- **It reads alone:** its header names the period and the settings that change its figures, and it carries its own legend.
- **Charts that share an attribute answer each other** (time, item, category). A pick or zoom on one, or in the title row, carries to every other chart that has it, which narrows to that part; the chart picked on keeps its whole course for the next pick. One control clears back to the pins as made. Each chart has a switch that takes it out of the link, for two periods side by side; a chart whose design fixes the attribute stays.
- **Its other settings are changed on its view**, which one click opens as the pin left it.
- **The persona arranges it:** drag by the title, resize, remove. A new pin takes half the width, and the board survives a reload.

## Build

In `views/`, on [app-stack.md](app-stack.md):

- A view draws itself on the board too: one context tells it which panel to draw alone, another hands `useSelection()` the pinned settings in place of the URL's. A write to a shared attribute on the board goes to one board state, which linked tiles read over their pinned value; other writes are dropped unless they move to a view. A chart that only highlights a pick on its view takes it as its domain on the board.
- A kit chart does the same with `page(spec, { into, only })`, and takes its pin button through `action` ([kit README](../../viz-prototype/kit/README.md#in-an-app)).
- A pin is `{view, panel, params, x, y, w, h, free}`, kept in `localStorage` and checked as it is read.
- The grid is React Grid Layout with the panel header as the only drag handle, so a brush inside a chart never moves it.

## Check

Add to the walk, the build check and the data-that-grows pass:

- a pick on one chart narrows the others that share it, and a chart taken out of the link keeps its own;
- screenshot the board with two pins (`shot.py --session` keeps them between shots);
- with grown data, reopen the pinned board: headers stay true, and a pin's value no longer in the rows falls back to the default.
