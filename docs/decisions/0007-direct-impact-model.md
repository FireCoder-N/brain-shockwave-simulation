# 0007. Direct impact model: a skull dent pressing on an anchored gel sphere

- Status: accepted
- Date: 2026-12-06
- Supersedes part of [0006](0006-sourced-punch-views-skull.md): "No-skull mode: removed".

## Context

In the brain-in-skull model (ADR 0006) the punch throws the head, and the brain shows up as lagging
behind the skull: the right mechanism for a thrown head, but without a visible starting point at the
hit. The original prototype (`prototypes/cerebro-viscoelastico.html`) showed the impact itself: a
dent at the hit point travelling into a gel sphere held in place. The owner wants that view as a
second model, consistent with the sourced punch.

Pressing the agreed punch force (peak ≈ 2.1 kN) directly onto brain tissue (G ≈ 1.6 kPa) shoved the
whole brain ≈ 70 cm with > 1600 % strain. In a real punch the force lands on the skull, which bends
in only slightly.

## Decision

| Topic           | Choice                                                                                                                                                                                               |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Models          | Model dropdown: "Direct impact (sphere)", "Brain in skull (sphere)" (default, unchanged), "Two lobes" (coming soon)                                                                                  |
| Loading         | The same half-sine punch force F(t) as brain-in-skull bends the skull in by δ(t) = F(t)/k_s; the dent pushes the outer nodes in a 30° patch around the hit point along the blow, then releases at T  |
| Skull stiffness | k_s = 4023 N/mm, the mean dynamic stiffness of cadaver skulls (`yoganandan1995biomechanics`)                                                                                                         |
| Holding         | Every node hangs on a weak Kelvin-Voigt anchor to its rest point, as in the prototype: a foundation of the same tissue with stiffness G/ℓ² and damping η/ℓ² per volume, ℓ = R/2 (modelling constant) |
| Contact patch   | Half-angle 30° (≈ 7 cm across, a gloved fist), dent depth falling from full at the hit point to zero at the edge (modelling constant)                                                                |
| Sliders         | All stay active: punch speed, fist mass, guard, contact time and head mass set the force, hence the dent                                                                                             |
| View            | Positions in space (no head motion). The skull outline is hidden, since the fist acts on the brain directly                                                                                          |

## Consequences

- Default punch: deepest dent 0.52 mm, peak strain ≈ 2.5 %, the same at 2, 3 and 5 layers, and no
  layer crosses another. Far below the injury threshold (16.6 %): local skull bending alone loads
  the brain much less than the head being thrown, which matches the usual view that inertial
  loading dominates in punches.
- Two parameters (ℓ, patch angle) are modelling constants marked `[citation needed]`.
- Code: `src/physics/directImpact.js`; the engine takes a `model` argument.
