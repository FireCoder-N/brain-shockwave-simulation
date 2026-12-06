/**
 * Time integration of ordinary differential equations (ODEs).
 *
 * Every simulation is written in "first-order form": all changing quantities are collected in
 * one state vector y, and the physics is a function that returns how fast each one changes:
 *
 *   dy/dt = f(t, y)
 *
 * For a mass on a spring, y = [x, v] (position, velocity) and f returns [v, a]
 * (velocity, acceleration). Forces that depend on velocity, like damping, need no special
 * treatment: f simply reads v from y.
 *
 * States may be plain arrays or Float64Arrays (faster for large meshes); the integrator keeps
 * whichever type it is given.
 */

/** @typedef {number[] | Float64Array} Vector */

/**
 * The physics: rate of change of the state. Takes the time t [s] and state y, returns dy/dt
 * (same length and type as y).
 * @template {Vector} V
 * @typedef {(t: number, y: V) => V} Derivative
 */

/**
 * y + h·k, element by element.
 * @template {Vector} V
 * @param {V} y
 * @param {V} k
 * @param {number} h
 * @returns {V}
 */
function addScaled(y, k, h) {
  return /** @type {V} */ (y.map((yi, i) => yi + h * k[i]));
}

/**
 * One step of the classical fourth-order Runge-Kutta method (RK4).
 *
 * RK4 samples the slope f four times across the step and averages them,
 * weighting the midpoint samples twice:
 *
 *   k1 = f(t,          y)
 *   k2 = f(t + dt/2,   y + dt/2 · k1)
 *   k3 = f(t + dt/2,   y + dt/2 · k2)
 *   k4 = f(t + dt,     y + dt   · k3)
 *
 *   y(t + dt) = y + dt/6 · (k1 + 2·k2 + 2·k3 + k4)
 *
 * The error per unit time shrinks like dt⁴: halving dt makes the result ~16× more accurate.
 *
 * @template {Vector} V
 * @param {Derivative<V>} f
 * @param {number} t   Current time [s]
 * @param {V} y        Current state
 * @param {number} dt  Time step [s]
 * @returns {V} State at t + dt
 */
export function rk4Step(f, t, y, dt) {
  const k1 = f(t, y);
  const k2 = f(t + dt / 2, addScaled(y, k1, dt / 2));
  const k3 = f(t + dt / 2, addScaled(y, k2, dt / 2));
  const k4 = f(t + dt, addScaled(y, k3, dt));

  return /** @type {V} */ (
    y.map((yi, i) => yi + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]))
  );
}

/**
 * Advance a state by repeated RK4 steps.
 *
 * @template {Vector} V
 * @param {Derivative<V>} f
 * @param {V} y0          State at t0
 * @param {number} t0     Start time [s]
 * @param {number} dt     Time step [s]
 * @param {number} steps  Number of steps to take
 * @returns {{ t: number[], y: V[] }} Every time and state, including the start
 *   (steps + 1 entries)
 */
export function integrate(f, y0, t0, dt, steps) {
  const t = [t0];
  const y = [/** @type {V} */ (y0.slice())];
  for (let n = 0; n < steps; n++) {
    y.push(rk4Step(f, t[n], y[n], dt));
    t.push(t0 + (n + 1) * dt);
  }
  return { t, y };
}
