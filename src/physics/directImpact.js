/**
 * Direct impact: the fist presses on the brain's surface, and the brain is held in place by its
 * surroundings. A simplified picture of the impact itself (a dent that travels inward), with no
 * skull being thrown.
 *
 * Symbols
 *   G    shear modulus of the tissue [Pa]        η   its shear viscosity [Pa·s]
 *   ρ    density [kg/m³]                         m   node mass [kg],  V = m/ρ its volume [m³]
 *   ℓ    anchor length [m]                       x₀  a node's rest position [m]
 *   F(t) punch force (impact.js) [N]             d̂   direction the blow travels
 *
 * Holding the brain in place ("anchors"). Every node hangs on a weak Kelvin-Voigt spring to its
 * rest point, as in the original prototype. We size the anchors as an elastic foundation made of
 * the same tissue: per unit volume it has stiffness G/ℓ² and damping η/ℓ², so per node
 *
 *   k_a = (G / ℓ²)·V        c_a = (η / ℓ²)·V        F_anchor = −k_a·(x − x₀) − c_a·v
 *
 * A dent made at the surface then fades over a depth of roughly ℓ. ℓ is a MODELLING CONSTANT,
 * not a measured value: it stands for "the rest of the head" and only sets how local the dent is.
 *
 * The punch. Pressing the punch force straight onto brain tissue (as soft as jelly) would shove
 * the whole brain away by tens of centimeters. In a real punch the force lands on the skull, which
 * bends in only slightly. So the punch reaches the brain as a DENT of the skull:
 *
 *   δ(t) = F(t) / k_s          k_s: the skull's local stiffness [N/m]
 *
 * with the same half-sine force F(t) = F₀·sin(πt/T) as the brain-in-skull model (impact.js), so
 *
 *   δ  = (F₀/k_s)·sin(πt/T)
 *   δ̇ = (F₀/k_s)·(π/T)·cos(πt/T)
 *   δ̈ = −(F₀/k_s)·(π/T)²·sin(πt/T)          for 0 ≤ t ≤ T; after T the skull lets go.
 *
 * The dent pushes the outer nodes near the hit point along the blow direction d̂, deepest at the
 * hit point and fading to zero at the edge of a patch of half-angle α:
 *
 *   x_i = x₀_i + s_i·δ(t)·d̂,     s_i = (cos ψ_i − cos α) / (1 − cos α)   for ψ_i < α, else 0
 *
 * where ψ_i is the angle between node i and the hit point, seen from the center.
 */

/**
 * Anchor length ℓ as a fraction of the brain radius. MODELLING CONSTANT [citation needed]:
 * chosen so the dent reaches about halfway into the brain, close to the original prototype.
 */
export const ANCHOR_LENGTH_FRACTION = 0.5;

/**
 * Local stiffness of the skull under impact, k_s [N/m]: the mean dynamic stiffness of human
 * cadaver skulls, 4023 N/mm (yoganandan1995biomechanics, abstract).
 */
export const SKULL_STIFFNESS = 4023e3;

/**
 * Half-angle α of the contact patch [rad]. MODELLING CONSTANT [citation needed]: 30° on a brain
 * of radius 6.8 cm is a patch about 7 cm across, roughly a gloved fist (the glove's contact area
 * is measured in walilko2005biomechanics but not reported as a number).
 */
export const CONTACT_HALF_ANGLE = (30 * Math.PI) / 180;

/**
 * Anchor springs of every node.  k_a = (G/ℓ²)·m/ρ,   c_a = (η/ℓ²)·m/ρ
 *
 * @param {Float64Array} masses  Node masses m [kg]
 * @param {number} rho  Density ρ [kg/m³]
 * @param {number} G    Shear modulus [Pa]
 * @param {number} eta  Shear viscosity η [Pa·s]
 * @param {number} ell  Anchor length ℓ [m]
 * @returns {{ k: Float64Array, c: Float64Array }}  [N/m], [N·s/m]
 */
export function anchorConstants(masses, rho, G, eta, ell) {
  return {
    k: masses.map((m) => ((G / ell ** 2) * m) / rho),
    c: masses.map((m) => ((eta / ell ** 2) * m) / rho),
  };
}

/**
 * Add the anchor forces  F = −k_a·(x − x₀) − c_a·v  into `force`.
 *
 * @param {Float64Array} y      State [positions 3N | velocities 3N] (springNetwork.js)
 * @param {Float64Array} rest   Rest positions x₀ [m]
 * @param {{ k: Float64Array, c: Float64Array }} anchors  From anchorConstants
 * @param {Float64Array} force  3N entries [N], added to
 */
export function addAnchorForces(y, rest, anchors, force) {
  const V = rest.length; // offset of the velocities in y
  for (let n = 0; n < anchors.k.length; n++) {
    for (let i = 3 * n; i < 3 * n + 3; i++) {
      force[i] += -anchors.k[n] * (y[i] - rest[i]) - anchors.c[n] * y[V + i];
    }
  }
}

/**
 * Largest stable RK4 step for a node on its anchor alone (same rule as stableTimeStep in
 * springNetwork.js). It is the same for every node, since k_a/m and c_a/m don't depend on m:
 *
 *   ω_a = √(G / (ρℓ²)),   γ_a = η / (ρℓ²),   dt = min(1.4/ω_a, 1.35/γ_a)
 *
 * @param {number} rho [kg/m³] @param {number} G [Pa] @param {number} eta [Pa·s] @param {number} ell [m]
 * @returns {number} dt [s]
 */
export function anchorTimeStep(rho, G, eta, ell) {
  const w = Math.sqrt(G / (rho * ell ** 2));
  const gamma = eta / (rho * ell ** 2);
  return Math.min(w > 0 ? 1.4 / w : Infinity, gamma > 0 ? 1.35 / gamma : Infinity);
}

/**
 * Depth of the dent at each patch node, as a fraction s_i of the depth at the hit point (see the
 * file header). If no node lies inside the patch (a very coarse mesh), the nearest node takes the
 * full dent.
 *
 * @param {Float64Array} rest        Rest positions [m]
 * @param {Int32Array} outerNodes    Nodes on the outer surface
 * @param {number[]} hitPoint        Where the blow lands [m]
 * @param {number} [alpha]           Patch half-angle α [rad]
 * @returns {{ nodes: Int32Array, shape: Float64Array }}  0 < s_i ≤ 1
 */
export function contactPatch(rest, outerNodes, hitPoint, alpha = CONTACT_HALF_ANGLE) {
  const h = Math.hypot(...hitPoint);
  const cosAlpha = Math.cos(alpha);
  /** @type {number[]} */ const nodes = [];
  /** @type {number[]} */ const shape = [];
  let nearest = outerNodes[0];
  let bestCos = -Infinity;
  for (const n of outerNodes) {
    const p = [rest[3 * n], rest[3 * n + 1], rest[3 * n + 2]];
    const cosPsi =
      (p[0] * hitPoint[0] + p[1] * hitPoint[1] + p[2] * hitPoint[2]) / (Math.hypot(...p) * h);
    if (cosPsi > bestCos) [bestCos, nearest] = [cosPsi, n];
    if (cosPsi > cosAlpha) {
      nodes.push(n);
      shape.push((cosPsi - cosAlpha) / (1 - cosAlpha));
    }
  }
  if (nodes.length === 0) return { nodes: Int32Array.of(nearest), shape: Float64Array.of(1) };
  return { nodes: Int32Array.from(nodes), shape: Float64Array.from(shape) };
}

/**
 * Depth, speed and acceleration of the skull dent at the hit point (see the file header).
 *
 * @param {number} F0  Peak punch force F₀ [N]
 * @param {number} T   Contact duration [s]
 * @param {number} ks  Skull stiffness k_s [N/m]
 * @param {number} t   Time [s]
 * @returns {{ depth: number, rate: number, accel: number }}  δ [m], δ̇ [m/s], δ̈ [m/s²]
 */
export function dentMotion(F0, T, ks, t) {
  if (t < 0 || t > T) return { depth: 0, rate: 0, accel: 0 };
  const w = Math.PI / T;
  const d0 = F0 / ks; // deepest dent [m]
  return {
    depth: d0 * Math.sin(w * t),
    rate: d0 * w * Math.cos(w * t),
    accel: -d0 * w * w * Math.sin(w * t),
  };
}
