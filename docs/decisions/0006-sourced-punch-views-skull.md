# 0006. Sourced punch values, strain/displacement views, cut view, skull outline

- Status: accepted (no-skull decision superseded by [0007](0007-direct-impact-model.md))
- Date: 2026-12-06
- Supersedes parts of [0005](0005-spring-network-engine.md): the skull/no-skull choice and the
  three original displays.

## Context

The first visible engine (ADR 0005) used four placeholder constants, gave unrealistic results
without a skull, and its Deformation/Force views were too dense to read. The owner reviewed the
result and decided the points below.

## Decision

| Topic         | Choice                                                                                                                                                                                                                        |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| No-skull mode | Removed. Without a skull the brain absorbs the whole punch (> 100 mm, > 400 % strain); there is no principled way to scale it down. The brain is always loaded through a rigid skull                                          |
| Punch values  | Defaults from Walilko et al. 2005 (`walilko2005biomechanics`): effective fist mass 2.9 kg, speed 9 m/s, no guard; contact duration 12 ms (measured 11.4–13 ms). The Jab preset uses the same means                            |
| Head mass     | 4.54 kg, the Hybrid III 50th male head (`humaneticshybridiii50productsheet`)                                                                                                                                                  |
| New sliders   | Head mass (Model group, advanced, 2.5–6.5 kg) and contact time (Impact group, advanced, 5–30 ms). Head inertia stays a formula, I = (2/5)·M·R² with R = 9 cm (still `[citation needed]`)                                      |
| Displays      | Strain (default; springs colored by strain, the injury-relevant measure) and Displacement (nodes colored by movement relative to the skull). Pressure is listed as "coming soon". Spring tension was dropped (mesh-dependent) |
| Injury mark   | The strain legend marks the axonal injury threshold of Bain & Meaney 2000: Lagrangian strain 0.18, i.e. engineering strain 16.6 % (`physics/injury.js`)                                                                       |
| Cut view      | Toggle next to the axis gizmo (on by default). The cut plane goes through the center, always perpendicular to the camera. Strain shows a slice one layer thick; Displacement shows the far half                               |
| Align to hit  | Button next to the gizmo: the camera turns to look along r̂ × ẑ (r̂ = where the blow comes from), so the cut contains the blow line. A blow from the left is seen from the front                                                |
| Skull outline | Z-Anatomy skull (CC BY-SA 4.0, based on BodyParts3D) drawn faint in the text color around the brain, visual only. Credits in `public/models/README.md`                                                                        |
| Two lobes     | Listed as "coming soon", like the unfinished methods; the old preview illustrations were removed                                                                                                                              |

## Consequences

- The default punch is now about 3.5× stronger than before (peak force ≈ 2.1 kN, head Δv ≈ 3.6 m/s
  vs. 2.97 m/s measured), and the peak spring strain (≈ 50 %) is far above the injury threshold.
  Part of this is likely the coarse center of the mesh (one center node with spokes); the
  tetrahedral method should give a better strain field.
- CC BY-SA requires visible attribution for the skull on the site before it is published.
