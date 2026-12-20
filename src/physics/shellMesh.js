/**
 * Mesh of a solid sphere made of nested icosphere shells, as in the original prototype
 * (prototypes/cerebro-viscoelastico.html), generalized to any number of shells and detail.
 *
 *   node 0                     the center
 *   shell s = 1 … S            radius r_s = s·Δr, with Δr = R / S; Nv nodes each (one icosphere)
 *
 * Springs connect:
 *   - neighbors within a shell (the icosphere edges),
 *   - each node to the same direction on the next shell outward ("radial"),
 *   - each node to its neighbors' directions on the next shell ("diagonal"). Without these
 *     the quadrilaterals between shells could shear freely, like a box without cross-bracing.
 *
 * Lumped masses: each node carries the tissue in the spherical band around its shell, shared
 * equally by the Nv nodes of that shell:
 *
 *   center      band 0 … Δr/2           V₀ = (4/3)π (Δr/2)³
 *   shell s < S band r_s ± Δr/2         V_s = (4/3)π [(r_s + Δr/2)³ − (r_s − Δr/2)³]
 *   outer shell band R − Δr/2 … R       V_S = (4/3)π [R³ − (R − Δr/2)³]
 *
 * The bands fit together exactly, so the total mass is ρ·(4/3)πR³.
 */

import { icosphere, uniqueEdges } from './icosphere.js';

/**
 * @typedef {object} ShellMesh
 * @property {number} nodeCount           N = 1 + S·Nv
 * @property {number} shells              S
 * @property {number} nodesPerShell       Nv
 * @property {Float64Array} positions     Rest positions, [x0, y0, z0, x1, …] [m]
 * @property {Float64Array} masses        Lumped node masses [kg]
 * @property {Int32Array} shellOf         Shell index of each node (0 = center)
 * @property {Int32Array} springA         First node of each spring
 * @property {Int32Array} springB         Second node of each spring
 * @property {Float64Array} restLength    Rest length L₀ of each spring [m]
 * @property {Int32Array} outerNodes      Nodes on the outer surface (shell S)
 * @property {Int32Array} surfaceFaces    Outer-surface triangles as node triples (for drawing)
 */

/** Volume of a ball of radius r. @param {number} r [m] */
const ballVolume = (r) => (4 / 3) * Math.PI * r ** 3;

/**
 * @param {object} p
 * @param {number} p.radius        Sphere radius R [m]
 * @param {number} p.shells        Number of shells S ≥ 1
 * @param {number} p.subdivisions  Icosphere subdivisions n (Nv = 10·4ⁿ + 2 nodes per shell)
 * @param {number} p.density       Tissue density ρ [kg/m³]
 * @returns {ShellMesh}
 */
export function buildShellMesh({ radius: R, shells: S, subdivisions, density: rho }) {
  const { vertices, faces } = icosphere(subdivisions);
  const edges = uniqueEdges(faces);
  const Nv = vertices.length;
  const N = 1 + S * Nv;
  const dr = R / S;

  /** Index of the node on shell s (1 … S) in direction i of the icosphere. */
  const node = (/** @type {number} */ s, /** @type {number} */ i) => 1 + (s - 1) * Nv + i;

  // Positions and shell labels (the center stays at the origin with shell 0).
  const positions = new Float64Array(3 * N);
  const shellOf = new Int32Array(N);
  for (let s = 1; s <= S; s++) {
    for (let i = 0; i < Nv; i++) {
      const n = node(s, i);
      positions.set(
        vertices[i].map((x) => x * s * dr),
        3 * n,
      );
      shellOf[n] = s;
    }
  }

  // Lumped masses: m = ρ · (band volume) / (nodes sharing the band).
  const masses = new Float64Array(N);
  masses[0] = rho * ballVolume(dr / 2);
  for (let s = 1; s <= S; s++) {
    const rs = s * dr;
    const outer = s < S ? rs + dr / 2 : R;
    const bandVolume = ballVolume(outer) - ballVolume(rs - dr / 2);
    for (let i = 0; i < Nv; i++) masses[node(s, i)] = (rho * bandVolume) / Nv;
  }

  // Springs.
  /** @type {[number, number][]} */
  const pairs = [];
  for (let i = 0; i < Nv; i++) pairs.push([0, node(1, i)]); // center → first shell
  for (let s = 1; s <= S; s++) {
    for (const [i, j] of edges) pairs.push([node(s, i), node(s, j)]); // within the shell
    if (s < S) {
      for (let i = 0; i < Nv; i++) pairs.push([node(s, i), node(s + 1, i)]); // radial
      for (const [i, j] of edges) {
        pairs.push([node(s, i), node(s + 1, j)], [node(s, j), node(s + 1, i)]); // diagonal
      }
    }
  }
  const springA = Int32Array.from(pairs, ([a]) => a);
  const springB = Int32Array.from(pairs, ([, b]) => b);
  const restLength = Float64Array.from(pairs, ([a, b]) =>
    Math.hypot(
      positions[3 * b] - positions[3 * a],
      positions[3 * b + 1] - positions[3 * a + 1],
      positions[3 * b + 2] - positions[3 * a + 2],
    ),
  );

  return {
    nodeCount: N,
    shells: S,
    nodesPerShell: Nv,
    positions,
    masses,
    shellOf,
    springA,
    springB,
    restLength,
    outerNodes: Int32Array.from({ length: Nv }, (_, i) => node(S, i)),
    surfaceFaces: Int32Array.from(faces.flatMap((f) => f.map((i) => node(S, i)))),
  };
}
