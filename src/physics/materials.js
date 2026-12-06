/**
 * Wave speeds in a linear elastic solid.
 *
 * A solid carries two kinds of waves:
 *   - shear (S) waves: the material slides sideways, resisted by the shear modulus G;
 *   - longitudinal (P) waves: the material is compressed, resisted by K + 4G/3
 *     (the "P-wave modulus"; K is the bulk modulus).
 * Both follow the same pattern as a wave on a string:  speed = √(stiffness / density).
 *
 * These are standard results of linear elasticity (any continuum-mechanics textbook).
 */

/**
 * Shear-wave speed.
 *
 *   c_s = √(G / ρ)
 *
 * @param {number} G    Shear modulus [Pa]
 * @param {number} rho  Density [kg/m³]
 * @returns {number} c_s [m/s]
 */
export function shearWaveSpeed(G, rho) {
  return Math.sqrt(G / rho);
}

/**
 * Longitudinal (pressure) wave speed.
 *
 *   c_p = √((K + 4G/3) / ρ)
 *
 * @param {number} K    Bulk modulus [Pa]
 * @param {number} G    Shear modulus [Pa]
 * @param {number} rho  Density [kg/m³]
 * @returns {number} c_p [m/s]
 */
export function longitudinalWaveSpeed(K, G, rho) {
  return Math.sqrt((K + (4 / 3) * G) / rho);
}
