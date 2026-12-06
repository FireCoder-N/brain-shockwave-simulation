import { describe, expect, it } from 'vitest';
import { icosphere, uniqueEdges } from './icosphere.js';

describe('icosphere', () => {
  for (const n of [0, 1, 2, 3]) {
    it(`n = ${n}: V = 10·4ⁿ + 2, E = 30·4ⁿ, F = 20·4ⁿ, and V − E + F = 2`, () => {
      const { vertices, faces } = icosphere(n);
      const edges = uniqueEdges(faces);
      expect(vertices).toHaveLength(10 * 4 ** n + 2);
      expect(edges).toHaveLength(30 * 4 ** n);
      expect(faces).toHaveLength(20 * 4 ** n);
      expect(vertices.length - edges.length + faces.length).toBe(2);
    });
  }

  it('puts every vertex on the unit sphere', () => {
    for (const v of icosphere(2).vertices) expect(Math.hypot(...v)).toBeCloseTo(1, 12);
  });

  it('winds every triangle counter-clockwise seen from outside (normal points outward)', () => {
    const { vertices, faces } = icosphere(2);
    for (const [a, b, c] of faces) {
      const [pa, pb, pc] = [vertices[a], vertices[b], vertices[c]];
      const u = [pb[0] - pa[0], pb[1] - pa[1], pb[2] - pa[2]];
      const v = [pc[0] - pa[0], pc[1] - pa[1], pc[2] - pa[2]];
      const normal = [
        u[1] * v[2] - u[2] * v[1],
        u[2] * v[0] - u[0] * v[2],
        u[0] * v[1] - u[1] * v[0],
      ];
      const outward = normal[0] * pa[0] + normal[1] * pa[1] + normal[2] * pa[2];
      expect(outward).toBeGreaterThan(0);
    }
  });

  it('spaces the points evenly (longest edge < 1.3 × shortest)', () => {
    const { vertices, faces } = icosphere(3);
    const lengths = uniqueEdges(faces).map(([a, b]) =>
      Math.hypot(...vertices[a].map((x, i) => x - vertices[b][i])),
    );
    expect(Math.max(...lengths) / Math.min(...lengths)).toBeLessThan(1.3);
  });
});
