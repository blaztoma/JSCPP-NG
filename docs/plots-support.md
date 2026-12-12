# Matplot-style plots: host adapter

Implemented and validated 2026-12-12 on `codex/plots-support`, based on
`b0ce440`. The interpreter evaluates ordinary C++ source including
`<matplot/matplot.h>`; it does not rewrite generated C++ or execute Python.
It emits serializable data to a host. No DOM, Plotly or native graphics
backend is required inside the interpreter.

## Connection

```js
JSCPP.run(code, input, {
    plots: {
        onEvent: async event => {
            // draw: event.figure
            // show: event.figures
            // save: event.figure, event.path
            // Render or save using the application's graphics/file layer.
        },
        maxFigures: 64,
        maxPoints: 250000
    },
    // Supply the application's ordinary stdio, cancellation and timing settings.
});
```

The contract is in `src/shared/plot-types.ts`. Events own independent copies
of coordinates/labels. A rejected host promise stops C++ with an error.
`save` waits for host acknowledgement before executing the next statement.
Cancellation and execution/time limits remain active during host waits.
Each `JSCPP.run` owns its own figures and limits; no graphics state is global.
The host must discard stale events and pending writes after cancellation.

## Implemented generated-code subset

- `figure()`, `figure(bool)` (quiet flag accepted), `figure(handle)`;
  `figure_handle`, `gcf()`, `gca()`, default/empty handle bool checks.
- `hold(bool)`, `grid(bool)`, `axis(automatic)`.
- `plot/scatter/bar/fill(vector<T>, vector<U>)` with arithmetic element types.
  Input vectors are copied at the call; X/Y lengths must agree.
- `title/xlabel/ylabel`, `xticks/yticks(vector<double>)`,
  `xticklabels/yticklabels(vector<string>)`; axes getters return copies.
- Generated color reuse (`get_color_and_bump`, returned series `color`),
  bar width, `figure->draw()`, `show()`, `wait()`, PNG/SVG `save(path)`.

Handles are opaque IDs implemented as a small internal class, not a general
`shared_ptr` implementation. The generated `auto` color value is an opaque
palette index, not Matplot's public color-array API. There is one axes area per
figure; additional Matplot APIs, subplots, 3D, arbitrary styles, PDF and GUI
windows are outside this subset. The connected renderer chooses actual colors,
fonts and automatic limits. `axis(automatic)` delegates automatic scaling;
`show/wait` await rendering rather than waiting for window closure.

Other changes needed by existing Blockly output: `std::iota` for arithmetic
iterators, class `operator->` resolution before method invocation, and a
`setTimeout` fallback for browsers without `setImmediate`.

## Validation

```sh
npm run build
npx tsc --noEmit
npm run plots-test
node --test unit-tests/*.test.cjs
```

All **395** runtime tests passed, including **19** plot-related acceptance
tests: numeric types, copy behavior, categories, multiple figures, fill/color,
empty/single data, limits/replacement budget, async save/rejection/cancellation,
and iota subranges. The build completed (bundle-size warnings only).

Shell's separate `testing/blockly-jscpp-plots` demo uses a copy of this branch's
bundle and a Plotly host. Its reports verify:

- 16 existing Blockly-generated C++ graph programs execute successfully.
- Existing generator/native test suite: 17 passed with MSVC C++17,
  Matplot++ 1.2.2 and Gnuplot.
- The unchanged three-figure demo was compiled natively; all four series'
  X/Y data, bar widths, titles, axis titles and category labels match JSCPP.
- Edge: three rendered charts, real PNG/SVG files, editing/re-running C++,
  stop/restart, light/dark and 390px mobile layout, no page errors.

Direct native comparison covers the three demo figures; the 16-program JSCPP
run is an execution check, not a claim of exhaustive Matplot conformance.
Shell's normal vendor/runtime, SCORM build and live server were not replaced.
