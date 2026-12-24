# Galaxy

A galaxy of 200,000 stars and planets that pull on each other, simulated and drawn on the graphics card with WebGPU. Written in TypeScript and WGSL, without any library at run time. Watch it form from the Big Bang, or fly to a star and on into it, down to its atoms and the protons and neutrons in their nuclei.

![A barred spiral galaxy](public/preview.png)

It needs a browser with WebGPU: current versions of Chrome and Edge on Windows, Mac and Android, Safari 26 or newer, Firefox on Windows and on Macs with Apple chips. On Linux, Chrome has it for some graphics cards.

## What you can do

| Mouse and keys | Touch | |
|---|---|---|
| drag | one finger | turn the view |
| scroll, pinch | two fingers | zoom in on a star, on into it down to a nucleus, and out again |
| click | tap | fly to a star |
| Escape | | back to the whole galaxy |
| M | | from the galaxy to a drop of liquid and back |

The bar at the bottom sets the speed. Its buttons start from the Big Bang, make a black hole (the ringed ball, press it again to get the galaxy back), switch to sliding the view instead of turning it, and open the sliders: gravity between the stars, density, thickness, stickiness and how hard the mouse stirs. With stickiness, stars that touch become one, until some of them collapse into black holes. With every slider at the right end all of them do, and the picture goes black: stickiness back to the left brings the stars back.

During the Big Bang the line at the top shows the time since the beginning, how hot it is and, until matter falls together, how wide the matter of this galaxy is. Inside of a star it says what is there, how much fits between the top and the bottom of the picture and how much slower than real time it runs. Moving the mouse there pushes the atoms.

## Run it

    npm ci
    npm run dev       # http://localhost:5287, T shows how long the graphics card takes for each pass
    npm run build     # checks the types, then writes the site to dist/

`dist/` is a plain folder of files and works in any subfolder. The built page is on the `gh-pages` branch.

| File | What |
|---|---|
| main.ts | physics, camera, the page |
| cosmos.ts | how the real universe grew, cooled and got its ripples |
| story.ts | the Big Bang: what happens when, how fast time runs |
| render.ts | drawing |
| deep.ts | the way into a star, and how it looks in there |
| matter.ts | what a star or world consists of at its temperature |
| atom.ts | electron clouds, calculated from the charge of the nucleus |
| forces.ts, atoms.ts | forces between atoms, and atoms moving under them |
| galaxies.ts | where the stars start |
| gpu.ts | small WebGPU helpers |
| index.html | the page and its panel |

## What is real physics

- **Gravity.** Every star is pulled by all the others, summed up in a grid of 32 x 32 x 32 cells, far ones taken together (Barnes and Hut 1986), within about 1 % of adding up every cell, and by a halo of dark matter, which does most of the pulling, as in real galaxies.
- **Lives of stars.** Hydrogen fuses to helium, and in heavier stars on to carbon, neon, oxygen, silicon and iron. The masses this takes, how long it lasts compared with other stars and how hot the surface gets follow real stars. What is left is a white dwarf, a neutron star or a black hole; above 1.44 suns a white dwarf explodes (Chandrasekhar's limit).
- **Black holes.** Their edge is at 2GM/c², smaller if they spin (Kerr). Close to them gravity follows Paczynski and Wiita, time runs slower, light is bent on its way past them, spin drags space around with it (Lense and Thirring), and stars are torn apart inside the Roche limit.
- **The black hole scene.** A giant star collapses, gas swirls around the hole in a thin disc, rubs, heats up and slowly sinks in. Stars that come too close are stretched into streams, because the hole pulls harder on their near side. The side of the disc that comes towards you is bluer and brighter.
- **Worlds** are lit by the star that is brightest where they are, with shadows, and get as warm as that light makes them.
- **The Big Bang.** Space grows by Friedmann's equations with the numbers the Planck satellite measured (2018), and the temperatures on the clock follow from that. The dots are a ball with the matter of the Milky Way and its dark halo, 1.5e12 suns, a little denser than the rest. The ripples in it are drawn by lot with the measured strength. They grow by a formula (Zeldovich) while they are small; then every dot pulls on every other one, and the web and the clumps arise by themselves.
- **Inside a star or world.** What is there follows from its elements and its temperature: gas, plasma, hydrogen molecules, ice, water, steam, rock, iron, graphite, white dwarf or neutron star matter. The electron clouds are solved from the charge of the nucleus alone (Kohn and Sham, local density), within .03 % of the energies in the tables of NIST. The atoms move under forces: hydrogen from our own solution of Schroedinger's equation, iron after Finnis and Sinclair, carbon after Tersoff, rock after Matsui, water with q-TIP4P/F.
- **The liquid** is computed with smoothed particles: pressure, viscosity, and surface tension after Akinci (2013).

## What is simplified

- 200,000 dots stand for a whole galaxy. Three in ten of them are planets and other worlds that do not shine; they drift freely instead of circling a star. They are drawn far too big, or you would see none of them up close.
- The halo is a fixed formula, not made of particles. The bar and the arms are put in as a slowly turning wave in its pull; stars crowd together where it passes and move on. They do not arise by themselves.
- Stars of the disc are gently led back to round orbits, so that the disc stays thin.
- Where the sliders crowd thousands of stars into one spot, each pushes and drags only some of its neighbours, or the page would stand still.
- In the black hole scene gas that falls in is replaced by new gas at the edge, or the disc would run dry. The gas feels only the hole, not itself, and rubs against a smooth disc instead of its real neighbours. A real disc like this is about 1000 times hotter and shines in X-rays: the colours are moved to where you can see them. The cloudy patches and the ring at the edge of the shadow are painted on.
- Stars age about eight times slower than they should next to the turning of the galaxy, or the big ones would be gone before you could look at them.
- Light travels at 5 units, a bit more than six times as fast as the stars in the disc, so that black holes are big enough to see. In a real galaxy it is more than a thousand times as fast.
- The Big Bang: gas moves like dark matter until the disc forms. That the gas cools and sinks into the middle is not worked out: from about 2 to 3.7 billion years the rules of the galaxy take over and each dot goes to the orbit it was given, so the arms and the size of the disc are put in. Too many stars light up too early, and what is around the ball is left out. A dot that lights up gets the weight of a star drawn by lot, which makes all of them together 28 % heavier by the time the disc forms. How fast you watch is chosen by hand and changes on the way, so once the disc is there the years on the clock do not fit what you see: until today it turns about 3 times instead of about 46, and a sun uses up 1 % of its life instead of most of it.
- Inside a star: the way from the surface to the first atoms is shortened, the grain that rushes by is decoration, but the length in the line at the top is right. In crystals and water the clouds are those of free atoms laid over each other. In a gas only hydrogen makes bonds, other atoms bounce. Protons and neutrons are drawn as balls of about the right size, which they are not, and quarks are not shown. What is in a black hole nobody knows: there is no way in.

## On weaker graphics cards

It starts with 200,000 stars, and by itself goes down to 100,000 or 45,000 when a computer cannot keep up. Phones start at 45,000. `?stars=500000` behind the address asks for another number. The physics is always the same. When pictures take too long they are drawn with fewer pixels, down to half as many across, and sharper again once there is time. Each picture is one step of time, 60 to 100 in a second depending on the screen: where the graphics card manages fewer, the galaxy turns more slowly. Nothing runs while the page is hidden.

The page sends nothing anywhere. It remembers the speed, the mouse force and whether the sliders are open, in your browser only.

## Credits

The WebGPU helpers in gpu.ts and the bloom shaders are adapted from [rallybench](https://github.com/matthewthedude/rallybench) by @matthewabides, MIT licence, see [THIRD_PARTY_LICENSES.txt](public/THIRD_PARTY_LICENSES.txt). Tone mapping: Narkowicz's fit of the ACES curve.
