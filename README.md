# Galaxy

A galaxy of 200,000 stars and planets, simulated live on your graphics card in the browser. Written in TypeScript, with the simulation and the drawing in WebGPU shaders (WGSL).

**Live: https://danielbusnz.github.io/galaxy/** (needs a browser with WebGPU)

- Drag to turn, scroll to zoom in on a star, click to fly to one, Escape to go back.
- The star button starts from a big bang. The button next to it, with the ringed ball, makes a black hole; press it again to get the galaxy back. The sliders change gravity, density, thickness, stickiness and how hard the mouse pushes.
- It starts with 200,000 bodies, and by itself goes down to 100,000 or 45,000 when a computer cannot keep up. Phones start at 45,000. `?stars=500000` behind the address asks for another number.

## What is simulated
- Gravity: stars pull on each other through a grid of cells, and far cells are taken together (Barnes and Hut 1986). That is within about 1 % of adding up every cell. Heavy balls and black holes pull one by one.
- Stars press light elements into heavier ones, shine, burn out, and can end as black holes that bend light.
- The black hole scene: a giant star collapses, gas swirls around the hole in a thin disc, rubs, heats up and slowly sinks in. Stars that come too close are stretched into streams, because the hole pulls harder on their near side. The hole bends the light around it, drags space along with its spin, and the side of the disc that comes towards you is bluer and brighter.
- Sticky stars merge and keep their mass, speed and spin.

## What is simplified
- The spiral arms and the unseen halo are built in: they do not form by themselves.
- In the black hole scene gas that falls in is replaced by new gas at the edge, or the disc would run dry. The gas feels only the hole, not itself, and rubs against a smooth disc instead of its real neighbours. The strong pull is an approximation (Paczynski and Wiita 1980), and so is the bent light. A real disc like this is about 1000 times hotter and shines in X-rays: the colours are moved to where you can see them. The cloudy patches and the ring at the edge of the shadow are painted on.
- The big bang shows the right order of events, but its forces and speeds are tuned to look good, not taken from measurements.

## Run it
    npm install
    npm run dev      # http://localhost:5287
    npm run build    # type-checks, then builds into dist/

The built page is on the `gh-pages` branch. Some code is adapted from [rallybench](https://github.com/matthewthedude/rallybench) (MIT), see THIRD_PARTY_LICENSES.txt.
