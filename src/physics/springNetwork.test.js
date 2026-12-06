import { describe, expect, it } from 'vitest';
import { integrate } from './integrators.js';
import { exactDisplacement } from './oscillator.js';
import { buildShellMesh } from './shellMesh.js';
import {
  networkDerivative,
  springConstants,
  springMeasures,
  stableTimeStep,
} from './springNetwork.js';

/** Two equal masses on the x-axis joined by one spring of rest length L0. */
function dumbbell(/** @type {number} */ m, /** @type {number} */ L0) {
  return {
    nodeCount: 2,
    positions: Float64Array.from([0, 0, 0, L0, 0, 0]),
    masses: Float64Array.from([m, m]),
    springA: Int32Array.from([0]),
    springB: Int32Array.from([1]),
    restLength: Float64Array.from([L0]),
  };
}

/** State vector [positions | velocities] at rest. */
const restState = (/** @type {{ positions: Float64Array }} */ net) => {
  const y = new Float64Array(2 * net.positions.length);
  y.set(net.positions);
  return y;
};

const mesh = buildShellMesh({ radius: 0.0677, shells: 3, subdivisions: 1, density: 1030 });
const { k, c } = springConstants(mesh.restLength, 1560, 3.4);

describe('springConstants', () => {
  it('k = 3G·L₀ and c = 3η·L₀', () => {
    const { k: k1, c: c1 } = springConstants(Float64Array.from([0.01]), 1560, 3.4);
    expect(k1[0]).toBeCloseTo(3 * 1560 * 0.01, 12);
    expect(c1[0]).toBeCloseTo(3 * 3.4 * 0.01, 12);
  });
});

describe('networkDerivative', () => {
  it('two masses on a spring match the exact damped oscillator', () => {
    // Relative coordinate x = L − L₀ obeys μ·ẍ + c·ẋ + k·x = 0 with the reduced mass μ = m/2.
    const [m, L0, kk, cc] = [0.01, 0.02, 40, 0.05];
    const net = dumbbell(m, L0);
    const f = networkDerivative({
      network: net,
      k: Float64Array.from([kk]),
      c: Float64Array.from([cc]),
    });
    const y0 = restState(net);
    const [x0, v0] = [0.002, 0.1];
    y0[3] += x0 / 2; // stretch symmetrically
    y0[0] -= x0 / 2;
    y0[9] = v0 / 2; // separate symmetrically
    y0[6] = -v0 / 2;
    const { t, y } = integrate(f, y0, 0, 1e-4, 2000);
    const reduced = { m: m / 2, c: cc, k: kk };
    for (let n = 0; n < t.length; n += 100) {
      const extension = y[n][3] - y[n][0] - L0;
      expect(extension).toBeCloseTo(exactDisplacement(reduced, x0, v0, t[n]), 7);
    }
  });

  it('a mesh at rest stays at rest', () => {
    const dydt = networkDerivative({ network: mesh, k, c })(0, restState(mesh));
    for (const value of dydt) expect(Math.abs(value)).toBeLessThan(1e-9);
  });

  it('a mesh sliding as a whole feels no force (dampers only resist relative motion)', () => {
    const y = restState(mesh);
    const V = 3 * mesh.nodeCount;
    for (let n = 0; n < mesh.nodeCount; n++) y.set([0.3, -0.2, 0.1], V + 3 * n);
    const dydt = networkDerivative({ network: mesh, k, c })(0, y);
    for (let i = V; i < 2 * V; i++) expect(Math.abs(dydt[i])).toBeLessThan(1e-9);
  });

  it('internal forces conserve momentum: Σ m·a = 0 for any deformation', () => {
    const y = restState(mesh);
    let seed = 1;
    const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 2;
    for (let i = 0; i < y.length; i++) y[i] += (i < y.length / 2 ? 0.003 : 0.5) * random();
    const dydt = networkDerivative({ network: mesh, k, c })(0, y);
    const V = 3 * mesh.nodeCount;
    for (let axis = 0; axis < 3; axis++) {
      let momentumRate = 0;
      for (let n = 0; n < mesh.nodeCount; n++) {
        momentumRate += mesh.masses[n] * dydt[V + 3 * n + axis];
      }
      expect(Math.abs(momentumRate)).toBeLessThan(1e-9);
    }
  });

  it('driven nodes follow their prescribed motion; external forces are added', () => {
    const driver = {
      nodes: Int32Array.from([0]),
      motion: () => ({ v: [1, 2, 3], a: [4, 5, 6] }),
    };
    const f = networkDerivative({
      network: mesh,
      k,
      c,
      driver,
      externalForce: (_t, force) => {
        force[3] += 0.5; // node 1, x
      },
    });
    const dydt = f(0, restState(mesh));
    const V = 3 * mesh.nodeCount;
    expect([...dydt.subarray(0, 3)]).toEqual([1, 2, 3]);
    expect([...dydt.subarray(V, V + 3)]).toEqual([4, 5, 6]);
    expect(dydt[V + 3]).toBeCloseTo(0.5 / mesh.masses[1], 9);
  });
});

describe('springMeasures', () => {
  it('reports strain (L − L₀)/L₀ and tension k·x + c·ẋ', () => {
    const net = dumbbell(0.01, 0.02);
    const y = restState(net);
    y[3] = 0.025; // stretched by 5 mm → ε = 0.25
    y[9] = 0.1; // opening at 0.1 m/s
    const { strain, tension } = springMeasures(
      net,
      Float64Array.from([40]),
      Float64Array.from([0.05]),
      y,
    );
    expect(strain[0]).toBeCloseTo(0.25, 12);
    expect(tension[0]).toBeCloseTo(40 * 0.005 + 0.05 * 0.1, 12);
  });
});

describe('stableTimeStep', () => {
  it('keeps the dumbbell well inside RK4 stability (ω·dt ≤ 1.4)', () => {
    const net = dumbbell(0.01, 0.02);
    const dt = stableTimeStep(net, Float64Array.from([40]), Float64Array.from([0]));
    const w = Math.sqrt(40 / 0.005); // true ω₀ of the pair: √(k/μ)
    expect(w * dt).toBeLessThanOrEqual(1.4 + 1e-12);
  });

  it('gives a mesh simulation that stays bounded (no blow-up) over 2000 steps', () => {
    const dt = stableTimeStep(mesh, k, c);
    const y0 = restState(mesh);
    y0[3 * mesh.nodeCount + 3 * mesh.outerNodes[0]] = 1; // kick one surface node at 1 m/s
    const { y } = integrate(networkDerivative({ network: mesh, k, c }), y0, 0, dt, 2000);
    const last = y[y.length - 1];
    for (const value of last) expect(Number.isFinite(value)).toBe(true);
    const maxSpeed = Math.max(...last.subarray(3 * mesh.nodeCount).map(Math.abs));
    expect(maxSpeed).toBeLessThan(1);
  });
});
