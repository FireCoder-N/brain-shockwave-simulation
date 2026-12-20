/**
 * The punch: how much momentum it delivers, and how that momentum is spread over time.
 *
 * Symbols
 *   m_f  effective fist mass [kg]          v   fist speed [m/s]
 *   m_t  mass of the struck target [kg]    g   guard: fraction of the blow absorbed [0 … 1]
 *   J    impulse delivered [N·s]           T   contact duration [s]
 *
 * Collision. If fist and target move together during contact (a perfectly inelastic
 * collision), momentum conservation gives the impulse on the target:
 *
 *   J = μ·v,   with the reduced mass μ = m_f·m_t / (m_f + m_t)
 *
 * The guard absorbs a fraction g of it:  J_eff = (1 − g)·J.
 *
 * Time profile. The force rises and falls smoothly as a half sine over the contact time T:
 *
 *   F(t) = F₀·sin(πt/T)   for 0 ≤ t ≤ T, else 0
 *
 * Its area must equal the impulse: ∫₀ᵀ F dt = 2F₀T/π = J, so the peak force is F₀ = πJ / (2T).
 */

/** @typedef {[number, number, number]} Vec3 */

/**
 * Impulse of a perfectly inelastic collision.  J = m_f·m_t / (m_f + m_t) · v
 * @param {number} mFist    m_f [kg]
 * @param {number} v        v [m/s]
 * @param {number} mTarget  m_t [kg]
 * @returns {number} J [N·s]
 */
export function collisionImpulse(mFist, v, mTarget) {
  const mu = (mFist * mTarget) / (mFist + mTarget);
  return mu * v;
}

/**
 * Peak of the half-sine force pulse.  F₀ = πJ / (2T)
 * @param {number} J  Impulse [N·s]
 * @param {number} T  Contact duration [s]
 * @returns {number} F₀ [N]
 */
export function peakForce(J, T) {
  return (Math.PI * J) / (2 * T);
}

/**
 * Force of the half-sine pulse.  F(t) = F₀·sin(πt/T) on [0, T]
 * @param {number} J  Impulse [N·s]
 * @param {number} T  Contact duration [s]
 * @param {number} t  Time [s]
 * @returns {number} F [N]
 */
export function pulseForce(J, T, t) {
  if (t <= 0 || t >= T) return 0;
  return peakForce(J, T) * Math.sin((Math.PI * t) / T);
}

/**
 * Fraction of the impulse delivered by time t (the pulse's running integral, divided by J):
 *
 *   s(t) = (1 − cos(πt/T)) / 2    on [0, T];  0 before, 1 after
 *
 * A body that receives the impulse changes its velocity by Δv·s(t).
 *
 * @param {number} T [s]
 * @param {number} t [s]
 * @returns {number} s [-]
 */
export function pulseFraction(T, t) {
  if (t <= 0) return 0;
  if (t >= T) return 1;
  return (1 - Math.cos((Math.PI * t) / T)) / 2;
}

/**
 * Rate of change of s(t):  ṡ(t) = (π / 2T)·sin(πt/T) on [0, T]  (= F(t) / J)
 * @param {number} T [s]
 * @param {number} t [s]
 * @returns {number} ṡ [1/s]
 */
export function pulseFractionRate(T, t) {
  if (t <= 0 || t >= T) return 0;
  return (Math.PI / (2 * T)) * Math.sin((Math.PI * t) / T);
}

/**
 * Integral of s(t) from 0 to t. A body whose velocity is Δv·s(t) has moved Δv·S(t).
 *
 *   S(t) = t/2 − (T / 2π)·sin(πt/T)   on [0, T]
 *   S(t) = t − T/2                     after T   (the pulse's "center of mass" is at T/2)
 *
 * @param {number} T [s]
 * @param {number} t [s]
 * @returns {number} S [s]
 */
export function pulseFractionIntegral(T, t) {
  if (t <= 0) return 0;
  if (t >= T) return t - T / 2;
  return t / 2 - (T / (2 * Math.PI)) * Math.sin((Math.PI * t) / T);
}

/**
 * Velocity changes of a rigid head (the skull) that receives the impulse J along the blow
 * direction d̂, on a line passing at offset o from its center:
 *
 *   Δv = (J / M)·d̂                     change of linear velocity
 *   Δω = J·(o × d̂) / I                 change of angular velocity (torque impulse / inertia)
 *
 * The head is treated as a rigid ball with the same moment of inertia I about every axis.
 *
 * @param {object} p
 * @param {number} p.J              Impulse [N·s]
 * @param {Vec3} p.direction        Unit vector d̂ the blow travels along
 * @param {Vec3} p.offsetVector     Closest point o of the blow line to the head center [m]
 * @param {number} p.headMass       M [kg]
 * @param {number} p.headInertia    I [kg·m²]
 * @returns {{ deltaV: Vec3, deltaOmega: Vec3 }}  [m/s], [rad/s]
 */
export function headKick({ J, direction: d, offsetVector: o, headMass, headInertia }) {
  const torqueArm = /** @type {Vec3} */ ([
    o[1] * d[2] - o[2] * d[1],
    o[2] * d[0] - o[0] * d[2],
    o[0] * d[1] - o[1] * d[0],
  ]);
  return {
    deltaV: /** @type {Vec3} */ (d.map((x) => (J / headMass) * x)),
    deltaOmega: /** @type {Vec3} */ (torqueArm.map((x) => (J * x) / headInertia)),
  };
}
