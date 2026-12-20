/**
 * Damped harmonic oscillator: one mass m on a Kelvin-Voigt element (spring k, damper c).
 *
 *   m·ẍ + c·ẋ + k·x = 0
 *
 * It is the smallest version of the brain model (a network of masses joined by spring-dampers),
 * and it has an exact solution, so it is the reference that checks our time integration.
 *
 * Two numbers describe its behavior:
 *   ω₀ = √(k / m)          natural angular frequency: how fast it would swing with no damping
 *   ζ  = c / (2·√(k·m))    damping ratio:
 *                            ζ < 1  underdamped: oscillates while the swing dies out
 *                            ζ = 1  critically damped: returns fastest without overshooting
 *                            ζ > 1  overdamped: creeps back without oscillating
 *
 * The exact solutions are standard results (any vibrations textbook).
 */

/**
 * @typedef {object} Oscillator
 * @property {number} m  Mass [kg], > 0
 * @property {number} c  Damping coefficient [N·s/m], ≥ 0
 * @property {number} k  Spring stiffness [N/m], > 0
 */

/** Within this distance of ζ = 1 the motion is treated as critically damped. */
const CRITICAL_TOLERANCE = 1e-9;

/**
 * Natural angular frequency.  ω₀ = √(k / m)
 * @param {Oscillator} osc
 * @returns {number} ω₀ [rad/s]
 */
export function naturalFrequency({ m, k }) {
  return Math.sqrt(k / m);
}

/**
 * Damping ratio.  ζ = c / (2·√(k·m))
 * @param {Oscillator} osc
 * @returns {number} ζ [-]
 */
export function dampingRatio({ m, c, k }) {
  return c / (2 * Math.sqrt(k * m));
}

/**
 * Rate of change of the state y = [x, v], for the RK4 integrator.
 *
 *   ẋ = v
 *   v̇ = a = (−k·x − c·v) / m        (Newton: m·a = spring force + damper force)
 *
 * @param {Oscillator} osc
 * @returns {import('./integrators.js').Derivative<number[]>}
 */
export function oscillatorDerivative({ m, c, k }) {
  return (_t, [x, v]) => {
    const a = (-k * x - c * v) / m;
    return [v, a];
  };
}

/**
 * Mechanical energy: kinetic + energy stored in the spring.
 *
 *   E = ½·m·v² + ½·k·x²
 *
 * Without damping E stays constant; the damper removes it over time.
 *
 * @param {Oscillator} osc
 * @param {number} x  Displacement [m]
 * @param {number} v  Velocity [m/s]
 * @returns {number} E [J]
 */
export function oscillatorEnergy({ m, k }, x, v) {
  return 0.5 * m * v * v + 0.5 * k * x * x;
}

/**
 * Exact displacement x(t) for the starting conditions x(0) = x0, ẋ(0) = v0.
 *
 * Underdamped (ζ < 1), with damped frequency ω_d = ω₀·√(1 − ζ²):
 *   x(t) = e^(−ζω₀t) · [ x0·cos(ω_d t) + (v0 + ζω₀x0)/ω_d · sin(ω_d t) ]
 *
 * Critically damped (ζ = 1):
 *   x(t) = e^(−ω₀t) · [ x0 + (v0 + ω₀x0)·t ]
 *
 * Overdamped (ζ > 1), with two decay rates s₁,₂ = −ω₀·(ζ ∓ √(ζ² − 1)):
 *   x(t) = A·e^(s₁t) + B·e^(s₂t)
 *   where A + B = x0 and s₁A + s₂B = v0, so A = (v0 − s₂x0)/(s₁ − s₂), B = x0 − A.
 *
 * @param {Oscillator} osc
 * @param {number} x0  Initial displacement [m]
 * @param {number} v0  Initial velocity [m/s]
 * @param {number} t   Time [s]
 * @returns {number} x(t) [m]
 */
export function exactDisplacement(osc, x0, v0, t) {
  const w0 = naturalFrequency(osc);
  const zeta = dampingRatio(osc);

  if (Math.abs(zeta - 1) < CRITICAL_TOLERANCE) {
    return Math.exp(-w0 * t) * (x0 + (v0 + w0 * x0) * t);
  }

  if (zeta < 1) {
    const wd = w0 * Math.sqrt(1 - zeta * zeta);
    const decay = Math.exp(-zeta * w0 * t);
    return decay * (x0 * Math.cos(wd * t) + ((v0 + zeta * w0 * x0) / wd) * Math.sin(wd * t));
  }

  const root = Math.sqrt(zeta * zeta - 1);
  const s1 = -w0 * (zeta - root);
  const s2 = -w0 * (zeta + root);
  const A = (v0 - s2 * x0) / (s1 - s2);
  const B = x0 - A;
  return A * Math.exp(s1 * t) + B * Math.exp(s2 * t);
}
