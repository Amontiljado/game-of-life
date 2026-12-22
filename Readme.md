# Game Of Life

A flexible cellular automaton simulator based on Conway’s Game of Life, with support for:

- Different predefined rule sets
- Custom user-defined rules
- Multiple cell states (i.e. cell aging)
- Various visualization methods
- Several field initialization types: random values, patterns, presets etc.

## How to
Build:
```bash
npm run build
```

Local server:
```bash
npm run dev
```

## TODO
- possibly runtime state inversion bug (works fine without simulation)
- further notation support (RLE, different neighborhoods, etc.)
- multiple field initialization types: manual (draw mode required), presets (RLE?) etc.
- performance problem (need to dynamically change rendering speed)
- exclude static cells from calculation
- show statistics (text, maybe graphs?)
- selection & export to RLE
- tests