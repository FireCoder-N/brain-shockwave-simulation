import { describe, expect, it } from 'vitest';
import {
  addAnchorForces,
  anchorConstants,
  anchorTimeStep,
  contactPatch,
  dentMotion,
} from './directImpact.js';
import { buildShellMesh } from './shellMesh.js';

describe('anchors', () => {
  it('k_a = (G/ℓ²)·m/ρ and c_a = (η/ℓ²)·m/ρ', () => {
    // m = 1.03 kg, ρ = 1030 kg/m³ → V = 0.001 m³; G = 1000 Pa, η = 2 Pa·s, ℓ = 0.1 m
    const { k, c } = anchorConstants(Float64Array.of(1.03), 1030, 1000, 2, 0.1);
    expect(k[0]).toBeCloseTo((1000 / 0.01) * 0.001, 12); // 100 N/m
    expect(c[0]).toBeCloseTo((2 / 0.01) * 0.001, 12); // 0.2 N·s/m
  });

  it('pull a displaced, moving node back: F = −k_a·(x − x₀) − c_a·v', () => {
    const rest = Float64Array.of(0, 0, 0, 1, 1, 1);
    // node 0 displaced by (0.01, 0, 0) moving at (0, 2, 0); node 1 at rest
    const y = Float64Array.of(0.01, 0, 0, 1, 1, 1, 0, 2, 0, 0, 0, 0);
    const force = new Float64Array(6);
    addAnchorForces(y, rest, { k: Float64Array.of(100, 100), c: Float64Array.of(0.5, 0.5) }, force);
    expect(Array.from(force)).toEqual([-1, -1, 0, 0, 0, 0]);
  });

  it('stable step: min(1.4/ω_a, 1.35/γ_a) with ω_a = √(G/ρℓ²), γ_a = η/ρℓ²', () => {
    const [rho, G, eta, ell] = [1000, 1000, 1, 0.1];
    expect(anchorTimeStep(rho, G, eta, ell)).toBeCloseTo(
      Math.min(1.4 / Math.sqrt(G / (rho * ell ** 2)), 1.35 / (eta / (rho * ell ** 2))),
      12,
    );
  });
});

describe('contact patch', () => {
  const mesh = buildShellMesh({ radius: 1, shells: 2, subdivisions: 2, density: 1 });

  it('the dent is full depth at the hit point and fades to zero at α', () => {
    const alpha = Math.PI / 6;
    const { nodes, shape } = contactPatch(mesh.positions, mesh.outerNodes, [1, 0, 0], alpha);
    expect(nodes.length).toBeGreaterThan(1);
    nodes.forEach((n, j) => {
      const p = mesh.positions.subarray(3 * n, 3 * n + 3);
      const psi = Math.acos(p[0] / Math.hypot(...p));
      expect(psi).toBeLessThan(alpha);
      // s = (cos ψ − cos α) / (1 − cos α)
      expect(shape[j]).toBeCloseTo((Math.cos(psi) - Math.cos(alpha)) / (1 - Math.cos(alpha)), 9);
    });
    expect(Math.max(...shape)).toBeCloseTo(1, 9); // the icosphere has a node at +x
  });

  it('falls back to the nearest node when the patch is too small', () => {
    const { nodes, shape } = contactPatch(mesh.positions, mesh.outerNodes, [1, 0.01, 0], 1e-6);
    expect(nodes.length).toBe(1);
    expect(shape[0]).toBe(1);
  });
});

describe('skull dent', () => {
  const [F0, T, ks] = [2000, 0.012, 4e6]; // N, s, N/m → deepest dent 0.5 mm

  it('δ = F(t)/k_s: deepest, F₀/k_s, at half the contact time', () => {
    expect(dentMotion(F0, T, ks, T / 2).depth).toBeCloseTo(F0 / ks, 15);
    expect(dentMotion(F0, T, ks, T / 2).rate).toBeCloseTo(0, 12);
  });

  it('is zero before and after contact, and starts and ends at zero depth', () => {
    for (const t of [-1e-3, 2 * T])
      expect(dentMotion(F0, T, ks, t)).toEqual({ depth: 0, rate: 0, accel: 0 });
    expect(dentMotion(F0, T, ks, 0).depth).toBe(0);
    expect(dentMotion(F0, T, ks, T).depth).toBeCloseTo(0, 15);
    // δ̇(0) = (F₀/k_s)·π/T: the dent starts moving at once
    expect(dentMotion(F0, T, ks, 0).rate).toBeCloseTo(((F0 / ks) * Math.PI) / T, 12);
  });

  it('rate and acceleration are the time derivatives of the depth', () => {
    const t = 0.3 * T;
    const h = 1e-7;
    const at = (/** @type {number} */ s) => dentMotion(F0, T, ks, s);
    expect(at(t).rate).toBeCloseTo((at(t + h).depth - at(t - h).depth) / (2 * h), 6);
    expect(at(t).accel).toBeCloseTo((at(t + h).rate - at(t - h).rate) / (2 * h), 2);
  });
});
