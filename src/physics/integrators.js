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
 */

/**
 * The physics: rate of change of the state.
 * @callback Derivative
 * @param {number} t           Time [s]
 * @param {readonly number[]} y State vector
 * @returns {number[]} dy/dt, same length as y
 */

/**
 * y + h·k, element by element.
 * @param {readonly number[]} y
 * @param {readonly number[]} k
 * @param {number} h
 * @returns {number[]}
 */
function addScaled(y, k, h) {
  return y.map((yi, i) => yi + h * k[i]);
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
 * @param {Derivative} f
 * @param {number} t             Current time [s]
 * @param {readonly number[]} y  Current state
 * @param {number} dt            Time step [s]
 * @returns {number[]} State at t + dt
 */
export function rk4Step(f, t, y, dt) {
  const k1 = f(t, y);
  const k2 = f(t + dt / 2, addScaled(y, k1, dt / 2));
  const k3 = f(t + dt / 2, addScaled(y, k2, dt / 2));
  const k4 = f(t + dt, addScaled(y, k3, dt));

  return y.map((yi, i) => yi + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
}

/**
 * Advance a state by repeated RK4 steps.
 *
 * @param {Derivative} f
 * @param {readonly number[]} y0  State at t0
 * @param {number} t0             Start time [s]
 * @param {number} dt             Time step [s]
 * @param {number} steps          Number of steps to take
 * @returns {{ t: number[], y: number[][] }} Every time and state, including the start
 *   (steps + 1 entries)
 */
export function integrate(f, y0, t0, dt, steps) {
  const t = [t0];
  const y = [[...y0]];
  for (let n = 0; n < steps; n++) {
    y.push(rk4Step(f, t[n], y[n], dt));
    t.push(t0 + (n + 1) * dt);
  }
  return { t, y };
}
