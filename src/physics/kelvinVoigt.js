/**
 * Kelvin-Voigt element: a spring and a damper side by side.
 *
 *        ┌──/\/\/\/──┐        spring  (stiffness k)
 *   ●────┤           ├────●
 *        └───[==]────┘        damper  (damping coefficient c)
 *
 * Both parts share the same extension x, so their forces add:
 *
 *   F = k·x + c·ẋ
 *
 * Sign convention: x > 0 means stretched, and F > 0 means tension (the element pulls its two
 * ends together). The spring part depends on how far the element is stretched; the damper part
 * depends on how fast it is being stretched, so it resists motion but stores no energy.
 *
 * The same law per unit size gives stress from strain:  σ = E·ε + η·ε̇.
 */

/**
 * Force in a Kelvin-Voigt element.
 *
 *   F = k·x + c·ẋ
 *
 * @param {number} k     Spring stiffness [N/m]
 * @param {number} c     Damping coefficient [N·s/m]
 * @param {number} x     Extension (current length − rest length) [m]
 * @param {number} xDot  Extension rate ẋ [m/s]
 * @returns {number} Tension F [N]
 */
export function kelvinVoigtForce(k, c, x, xDot) {
  const springForce = k * x;
  const damperForce = c * xDot;
  return springForce + damperForce;
}

/**
 * Stress in a Kelvin-Voigt material.
 *
 *   σ = E·ε + η·ε̇
 *
 * @param {number} E       Elastic modulus [Pa]
 * @param {number} eta     Viscosity η [Pa·s]
 * @param {number} eps     Strain ε (relative extension) [-]
 * @param {number} epsDot  Strain rate ε̇ [1/s]
 * @returns {number} Stress σ [Pa]
 */
export function kelvinVoigtStress(E, eta, eps, epsDot) {
  return E * eps + eta * epsDot;
}
