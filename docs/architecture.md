# Architecture notes

`terminalreplay` uses a small set of composable modules:

1. `recorder` captures PTY input/output events and persists them as `.tr` JSON.
2. `replay` replays those events with timing controls in a real terminal.
3. `render` snapshots the terminal state at arbitrary timestamps and paints SVG frames.
4. `export` converts those frames into HTML, GIF, or MP4 artifacts.
5. `transform` provides non-destructive trim and merge operations.

This split keeps the recording format stable while allowing the renderer and exporters to evolve independently.
