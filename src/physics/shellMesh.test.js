import { describe, expect, it } from 'vitest';
import { buildShellMesh } from './shellMesh.js';

const R = 0.0677; // [m]
const rho = 1030; // [kg/m³]

describe('buildShellMesh', () => {
  for (const [S, n] of [
    [1, 1],
    [3, 2],
    [5, 1],
  ]) {
    describe(`S = ${S} shells, n = ${n} subdivisions`, () => {
      const mesh = buildShellMesh({ radius: R, shells: S, subdivisions: n, density: rho });
      const Nv = 10 * 4 ** n + 2;
      const E = 30 * 4 ** n; // icosphere edges

      it('has 1 + S·Nv nodes, with the outer shell at radius R', () => {
        expect(mesh.nodeCount).toBe(1 + S * Nv);
        for (const k of mesh.outerNodes) {
          const p = mesh.positions.subarray(3 * k, 3 * k + 3);
          expect(Math.hypot(...p)).toBeCloseTo(R, 12);
        }
      });

      it('has a total mass of exactly ρ·(4/3)πR³', () => {
        const total = mesh.masses.reduce((sum, m) => sum + m, 0);
        expect(total).toBeCloseTo(rho * (4 / 3) * Math.PI * R ** 3, 12);
      });

      it('counts springs: center + within shells + radial + diagonal', () => {
        const expected = Nv + S * E + (S - 1) * Nv + (S - 1) * 2 * E;
        expect(mesh.springA).toHaveLength(expected);
      });

      it('gives every spring two different nodes and a positive rest length', () => {
        for (let e = 0; e < mesh.springA.length; e++) {
          expect(mesh.springA[e]).not.toBe(mesh.springB[e]);
          expect(mesh.restLength[e]).toBeGreaterThan(0);
        }
      });

      it('connects every node to at least 3 springs', () => {
        const degree = new Int32Array(mesh.nodeCount);
        mesh.springA.forEach((a, e) => {
          degree[a]++;
          degree[mesh.springB[e]]++;
        });
        expect(Math.min(...degree)).toBeGreaterThanOrEqual(3);
      });

      it('draws the outer surface with outer nodes only', () => {
        const outer = new Set(mesh.outerNodes);
        expect(mesh.surfaceFaces).toHaveLength(3 * 20 * 4 ** n);
        for (const k of mesh.surfaceFaces) expect(outer.has(k)).toBe(true);
      });
    });
  }
});
