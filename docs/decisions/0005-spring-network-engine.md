# 0005. First visible engine: spring network, Method dropdown, skull toggle

- Status: accepted, partly superseded by [0006](0006-sourced-punch-views-skull.md)
- Date: 2026-12-06

## Context

After the physics foundations (ADR 0004) and the first sourced tissue values, the owner asked to
"keep iterating until we have something that I can actually see in the 3D models". Several
modelling approaches are possible (spring network, tetrahedral finite elements, radial 1D waves),
and a punch can load the brain in different ways. The owner preferred simple, testable options
first.

## Decision

| Topic           | Choice                                                                                                                                                                                                                      |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Method          | New **Method** dropdown in the viewport (Spring network / Tetrahedral elements / Radial waves). Only the spring network is implemented; the others are listed as "coming soon" and disabled                                 |
| Mesh            | Concentric icosphere shells (`icosphere.js`, `shellMesh.js`): a center node plus 1–5 layers of 42 / 162 / 642 nodes, lumped masses summing to ρ·(4/3)πR³                                                                    |
| Springs         | Kelvin-Voigt springs, k = 3G·L₀ and c = 3η·L₀ (incompressible approximation E = 3G). Central-force springs cannot set G and K independently, so the bulk-modulus slider waits for the tetrahedral method                    |
| Impact          | Inelastic fist-head collision: impulse J = μ·v·(1 − guard), delivered as a half-sine pulse of duration T, peak F₀ = πJ / (2T)                                                                                               |
| Loading         | Choice parameter **Skull** in the Model group: _Rigid skull_ (the blow kicks the rigid head, the outer layer follows the skull, the brain lags) or _No skull_ (the pulse pushes directly on the surface nodes near the hit) |
| Display         | Heatmap: nodes and surface colored by displacement relative to the skull (or the center of mass without a skull). Deformation: springs colored by strain. Force propagation: springs colored by tension                     |
| Color scale     | 0 to the largest value of the run so far, shown in the legend with units (mm, %, mN)                                                                                                                                        |
| Running         | The engine runs in a Web Worker (`simulations/springNetwork/worker.js`) and streams frames every 0.5 ms of simulated time; playback never runs ahead of the computed frames. Changing any setting resets the run            |
| Choice controls | `parameters.js` supports `type: 'choice'` parameters, rendered as a segmented toggle (`ChoiceToggle.jsx`); labels in `params.<id>.options.<option>`                                                                         |

## Provisional values (`[citation needed]`)

Head mass 4.5 kg, head radius 9 cm (head inertia of a uniform sphere), contact duration 10 ms,
contact radius 3 cm. They are marked in `parameters.js` and should be replaced with sourced values.

## Consequences

- With a rigid skull the default jab gives about 3.7 mm displacement and 12 % peak spring strain,
  which is plausible. Without a skull the brain absorbs the whole punch and deforms absurdly
  (> 100 mm, > 400 % strain). That mode is useful for teaching, not as a realistic case.
- The tetrahedral method will need a much smaller time step: with K ≈ 2 GPa, pressure waves are
  about 1000× faster than shear waves.
- The "Two lobes" model still shows the preview illustration.
