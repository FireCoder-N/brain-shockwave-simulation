/**
 * Tissue injury thresholds, expressed in the strain measure our models use.
 *
 * Symbols:
 *   λ   stretch ratio = current length / rest length  [-]
 *   ε   engineering strain = λ − 1  (what springMeasures reports)  [-]
 *   E   Lagrangian (Green) strain = ½(λ² − 1)  (what bain2000tissue reports)  [-]
 *
 * The two measures agree for small stretches but drift apart for larger ones:
 *   E = ε + ε²/2      and back      ε = √(1 + 2E) − 1
 */

/**
 * Strain above which axons in white matter are likely to be injured: the "optimal" functional
 * threshold (loss of nerve signal) of bain2000tissue, p. 615, as a Lagrangian strain.
 */
export const AXONAL_INJURY_LAGRANGIAN = 0.18;

/**
 * Engineering strain ε that corresponds to a Lagrangian strain E:  ε = √(1 + 2E) − 1
 * @param {number} E  Lagrangian strain [-]
 * @returns {number} ε [-]
 */
export function engineeringFromLagrangian(E) {
  return Math.sqrt(1 + 2 * E) - 1;
}

/**
 * Lagrangian strain E of an engineering strain ε:  E = ε + ε²/2
 * @param {number} eps  Engineering strain ε [-]
 * @returns {number} E [-]
 */
export function lagrangianFromEngineering(eps) {
  return eps + (eps * eps) / 2;
}

/** The axonal injury threshold as an engineering strain (≈ 0.166). */
export const AXONAL_INJURY_STRAIN = engineeringFromLagrangian(AXONAL_INJURY_LAGRANGIAN);
