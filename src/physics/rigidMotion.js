/**
 * Rigid-body motion of the skull after a blow.
 *
 * The skull gains its velocity changes Δv and Δω gradually, following the force pulse
 * (see impact.js): at time t it has received the fraction s(t) of the impulse. So:
 *
 *   linear velocity      V(t) = Δv·s(t)          angular velocity  ω(t) = |Δω|·s(t)
 *   linear acceleration  A(t) = Δv·ṡ(t)          angular accel.    α(t) = |Δω|·ṡ(t)
 *   center position      c(t) = Δv·S(t)          rotation angle    θ(t) = |Δω|·S(t)
 *
 * The rotation axis k̂ = Δω / |Δω| stays fixed. A point attached to the skull, at r₀ from the
 * center at rest, is at
 *
 *   r(t) = Rot(k̂, θ)·r₀                       (rotated by θ about k̂)
 *   x(t) = c(t) + r(t)
 *   v(t) = V(t) + ω k̂ × r                     (velocity of a point on a spinning body)
 *   a(t) = A(t) + α k̂ × r + ω² k̂ × (k̂ × r)   (tangential + centripetal acceleration)
 */

import { pulseFraction, pulseFractionIntegral, pulseFractionRate } from './impact.js';

/** @typedef {[number, number, number]} Vec3 */

/** @param {Vec3} a @param {Vec3} b @returns {Vec3} */
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

/**
 * Rotate a vector about a unit axis (Rodrigues' formula):
 *
 *   Rot(k̂, θ)·v = v·cos θ + (k̂ × v)·sin θ + k̂ (k̂·v)(1 − cos θ)
 *
 * @param {Vec3} v
 * @param {Vec3} k      Unit rotation axis
 * @param {number} theta  Angle [rad], counter-clockwise looking down the axis
 * @returns {Vec3}
 */
export function rotate(v, k, theta) {
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  const kxv = cross(k, v);
  const kv = k[0] * v[0] + k[1] * v[1] + k[2] * v[2];
  return /** @type {Vec3} */ (v.map((vi, i) => vi * c + kxv[i] * s + k[i] * kv * (1 - c)));
}

/**
 * @typedef {object} SkullState
 * @property {Vec3} center        c [m]
 * @property {Vec3} velocity      V [m/s]
 * @property {Vec3} acceleration  A [m/s²]
 * @property {Vec3} axis          k̂ (unit; arbitrary when there is no spin)
 * @property {number} angle       θ [rad]
 * @property {number} omega       ω [rad/s]
 * @property {number} alpha       α [rad/s²]
 */

/**
 * Skull state at time t.
 * @param {object} p
 * @param {Vec3} p.deltaV       Δv [m/s]
 * @param {Vec3} p.deltaOmega   Δω [rad/s]
 * @param {number} p.duration   Contact duration T [s]
 * @param {number} t            Time [s]
 * @returns {SkullState}
 */
export function skullState({ deltaV, deltaOmega, duration: T }, t) {
  const s = pulseFraction(T, t);
  const sDot = pulseFractionRate(T, t);
  const S = pulseFractionIntegral(T, t);
  const spin = Math.hypot(...deltaOmega);
  return {
    center: /** @type {Vec3} */ (deltaV.map((x) => x * S)),
    velocity: /** @type {Vec3} */ (deltaV.map((x) => x * s)),
    acceleration: /** @type {Vec3} */ (deltaV.map((x) => x * sDot)),
    axis: spin > 0 ? /** @type {Vec3} */ (deltaOmega.map((x) => x / spin)) : [0, 0, 1],
    angle: spin * S,
    omega: spin * s,
    alpha: spin * sDot,
  };
}

/**
 * Position, velocity and acceleration of a point attached to the skull.
 * @param {SkullState} skull
 * @param {Vec3} r0  Position relative to the center at rest [m]
 * @returns {{ x: Vec3, v: Vec3, a: Vec3 }}
 */
export function attachedPoint(skull, r0) {
  const { center, velocity, acceleration, axis: k, angle, omega, alpha } = skull;
  const r = rotate(r0, k, angle);
  const kxr = cross(k, r);
  const kxkxr = cross(k, kxr);
  return {
    x: /** @type {Vec3} */ (r.map((ri, i) => center[i] + ri)),
    v: /** @type {Vec3} */ (kxr.map((w, i) => velocity[i] + omega * w)),
    a: /** @type {Vec3} */ (
      kxr.map((w, i) => acceleration[i] + alpha * w + omega * omega * kxkxr[i])
    ),
  };
}

/**
 * Express a world position in the skull's own frame (undo the rigid motion):
 *
 *   r₀ = Rot(k̂, −θ)·(x − c)
 *
 * Used to show how the brain moves relative to its skull.
 *
 * @param {SkullState} skull
 * @param {Vec3} x  World position [m]
 * @returns {Vec3}
 */
export function toSkullFrame(skull, x) {
  const { center, axis, angle } = skull;
  return rotate(/** @type {Vec3} */ (x.map((xi, i) => xi - center[i])), axis, -angle);
}
