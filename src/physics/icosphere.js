/**
 * Icosphere: an evenly spaced set of points on the unit sphere, made by repeatedly subdividing
 * the 20 triangles of an icosahedron and pushing the new points out onto the sphere.
 *
 * After n subdivisions:
 *   vertices  V = 10·4ⁿ + 2
 *   edges     E = 30·4ⁿ
 *   triangles F = 20·4ⁿ
 * (so V − E + F = 2, Euler's formula for a closed surface).
 *
 * Unlike a latitude/longitude grid, an icosphere has no crowded poles, so every point represents
 * about the same area. This is why the brain mesh uses it for its shells.
 */

/** @typedef {[number, number, number]} Vec3 */

/** Golden ratio: the 12 icosahedron corners are the cyclic permutations of (0, ±1, ±τ). */
const TAU = (1 + Math.sqrt(5)) / 2;

/** @param {Vec3} p @returns {Vec3} */
function normalize([x, y, z]) {
  const r = Math.hypot(x, y, z);
  return [x / r, y / r, z / r];
}

/** Icosahedron corners (unnormalized) and its 20 triangles, wound counter-clockwise from outside. */
const ICOSAHEDRON_VERTICES = /** @type {Vec3[]} */ ([
  [-1, TAU, 0],
  [1, TAU, 0],
  [-1, -TAU, 0],
  [1, -TAU, 0],
  [0, -1, TAU],
  [0, 1, TAU],
  [0, -1, -TAU],
  [0, 1, -TAU],
  [TAU, 0, -1],
  [TAU, 0, 1],
  [-TAU, 0, -1],
  [-TAU, 0, 1],
]);
const ICOSAHEDRON_FACES = [
  [0, 11, 5],
  [0, 5, 1],
  [0, 1, 7],
  [0, 7, 10],
  [0, 10, 11],
  [1, 5, 9],
  [5, 11, 4],
  [11, 10, 2],
  [10, 7, 6],
  [7, 1, 8],
  [3, 9, 4],
  [3, 4, 2],
  [3, 2, 6],
  [3, 6, 8],
  [3, 8, 9],
  [4, 9, 5],
  [2, 4, 11],
  [6, 2, 10],
  [8, 6, 7],
  [9, 8, 1],
];

/**
 * Build a unit icosphere.
 *
 * Each subdivision splits every triangle into four by adding a point at the middle of each edge
 * (shared between the two triangles that use the edge) and moving it out to the sphere:
 *
 *        a                 a
 *       / \               / \
 *      /   \     →      ab---ca
 *     /     \           / \ / \
 *    b-------c         b---bc--c
 *
 * @param {number} subdivisions  n ≥ 0
 * @returns {{ vertices: Vec3[], faces: [number, number, number][] }}
 */
export function icosphere(subdivisions) {
  /** @type {Vec3[]} */
  const vertices = ICOSAHEDRON_VERTICES.map(normalize);
  let faces = /** @type {[number, number, number][]} */ (ICOSAHEDRON_FACES.map((f) => [...f]));

  for (let level = 0; level < subdivisions; level++) {
    /** Midpoint vertex of each edge, keyed by its two (sorted) end vertices. */
    const midpoints = new Map();
    const midpoint = (/** @type {number} */ a, /** @type {number} */ b) => {
      const key = a < b ? `${a},${b}` : `${b},${a}`;
      let index = midpoints.get(key);
      if (index === undefined) {
        const [pa, pb] = [vertices[a], vertices[b]];
        index = vertices.push(normalize([pa[0] + pb[0], pa[1] + pb[1], pa[2] + pb[2]])) - 1;
        midpoints.set(key, index);
      }
      return index;
    };

    /** @type {[number, number, number][]} */
    const next = [];
    for (const [a, b, c] of faces) {
      const ab = midpoint(a, b);
      const bc = midpoint(b, c);
      const ca = midpoint(c, a);
      next.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]);
    }
    faces = next;
  }

  return { vertices, faces };
}

/**
 * The unique edges of a triangle mesh, each listed once as [i, j] with i < j.
 * @param {readonly (readonly number[])[]} faces
 * @returns {[number, number][]}
 */
export function uniqueEdges(faces) {
  const seen = new Set();
  /** @type {[number, number][]} */
  const edges = [];
  for (const face of faces) {
    for (let k = 0; k < 3; k++) {
      const a = Math.min(face[k], face[(k + 1) % 3]);
      const b = Math.max(face[k], face[(k + 1) % 3]);
      const key = `${a},${b}`;
      if (!seen.has(key)) {
        seen.add(key);
        edges.push([a, b]);
      }
    }
  }
  return edges;
}
