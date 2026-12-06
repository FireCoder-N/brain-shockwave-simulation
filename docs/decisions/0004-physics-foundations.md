# 0004. Physics foundations: RK4, math-style code, exact-solution tests

- Status: accepted
- Date: 2026-12-06

## Context

The site is ready for a real physics engine. The owner asked to start small, test everything, and
keep the code clear enough that a reader can see the underlying math in it. The Spanish prototype
(`prototypes/cerebro-viscoelastico.html`) uses a network of point masses joined by Kelvin-Voigt
spring-dampers, stepped with semi-implicit Euler.

## Decision

| Topic      | Choice                                                                                                                                                                                                  |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| First step | Material formulas (wave speeds, Kelvin-Voigt law) and a single damped oscillator, verified against its exact solution. No UI changes yet                                                                |
| Integrator | Classical Runge-Kutta 4 on a first-order state `dy/dt = f(t, y)`. Handles velocity-dependent damping naturally (velocity Verlet does not); ~3× the work of semi-implicit Euler, negligible at our sizes |
| Math style | Short ASCII names matching the textbook symbols (`k`, `m`, `zeta`, `w0`), with the formula written in the JSDoc or a comment above the code (`ω₀ = √(k / m)`)                                           |
| Tests      | Each physics function is checked against an exact result: a textbook value, the governing equation itself, or the method's known order of accuracy                                                      |
| Literature | Building blocks with exact solutions need no paper values; material values will come from `references.bib` once the papers are triaged                                                                  |

## Consequences

- New solvers express their physics as a `Derivative` function and reuse `rk4Step` / `integrate`
  from `src/physics/integrators.js`.
- If performance ever matters (large meshes), RK4 can be optimized in place (preallocated typed
  arrays) without changing its interface.
