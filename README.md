# Galaxy

A galaxy of 45,000 stars, simulated live on your graphics card in the browser. Written in TypeScript, with the simulation and the drawing in WebGPU shaders (WGSL).

**Live: https://danielbusnz.github.io/galaxy/** (needs a browser with WebGPU)

- Drag to turn, scroll to zoom in on a star, click to fly to one, Escape to go back.
- The star button starts from a big bang. The sliders change gravity, density, thickness, stickiness and how hard the mouse pushes.

## What is simulated
- Gravity: stars pull on each other through a grid of cells, heavy ones one by one.
- Stars press light elements into heavier ones, shine, burn out, and can end as black holes that bend light.
- Sticky stars merge and keep their mass, speed and spin.

## What is simplified
- The spiral arms and the unseen halo are built in: they do not form by themselves.
- The big bang shows the right order of events, but its forces and speeds are tuned to look good, not taken from measurements.

## Run it
    npm install
    npm run dev      # http://localhost:5287
    npm run build    # type-checks, then builds into dist/

The built page is on the `gh-pages` branch. Some code is adapted from [rallybench](https://github.com/matthewthedude/rallybench) (MIT), see THIRD_PARTY_LICENSES.txt.
