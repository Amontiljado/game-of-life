# Game Of Life

## How to
Build:
```bash
npm run build
```

Local server:
```bash
npm run serve
```

## TODO
- possibly runtime state inversion bug (works fine without simulation)
- further notation support (RLE, different neighborhoods, etc.)
- multiple field initialization types: manual (draw mode required), presets (RLE?) etc.
- move predefined algorithms from HTML to the separate JSON with additional data (recommended presets etc.)
- performance problem (need to dynamically change rendering speed)
- exclude static cells from calculation
- show statistics (text, maybe graphs?)
- tests