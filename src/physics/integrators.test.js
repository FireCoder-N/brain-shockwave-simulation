import { describe, expect, it } from 'vitest';
import { integrate, rk4Step } from './integrators.js';
import { exactDisplacement, oscillatorDerivative, oscillatorEnergy } from './oscillator.js';

/** dy/dt = y, so y(t) = e^t when y(0) = 1. */
const growth = (/** @type {number} */ _t, /** @type {readonly number[]} */ [y]) => [y];

/** Error of RK4 on dy/dt = y at t = 1, using time step dt. */
function growthError(/** @type {number} */ dt) {
  const steps = Math.round(1 / dt);
  const { y } = integrate(growth, [1], 0, dt, steps);
  return Math.abs(y[steps][0] - Math.E);
}

describe('rk4Step', () => {
  it('integrates a cubic exactly (RK4 is exact for polynomials up to degree 3 in t)', () => {
    // dy/dt = t³  →  y(2) = 2⁴/4 = 4
    const cubic = (/** @type {number} */ t) => [t ** 3];
    let y = [0];
    for (let n = 0; n < 4; n++) y = rk4Step(cubic, n * 0.5, y, 0.5);
    expect(y[0]).toBeCloseTo(4, 12);
  });

  it('does not modify the state it is given', () => {
    const y = [1];
    rk4Step(growth, 0, y, 0.1);
    expect(y).toEqual([1]);
  });
});

describe('integrate', () => {
  it('returns the start plus one entry per step', () => {
    const { t, y } = integrate(growth, [1], 2, 0.5, 4);
    expect(t).toEqual([2, 2.5, 3, 3.5, 4]);
    expect(y).toHaveLength(5);
  });

  it('follows e^t closely', () => {
    expect(growthError(0.1)).toBeLessThan(1e-5);
  });

  it('is fourth-order: halving dt makes the error ~16× smaller', () => {
    const ratio = growthError(0.1) / growthError(0.05);
    expect(ratio).toBeGreaterThan(14);
    expect(ratio).toBeLessThan(18);
  });
});

describe('RK4 on the damped oscillator', () => {
  // m = 1 kg, k = 100 N/m (ω₀ = 10 rad/s); dt = 1 ms, 1000 steps = 1 s ≈ 1.6 periods.
  const dt = 1e-3;
  const steps = 1000;
  const x0 = 0.01;
  const v0 = 0.5;

  const REGIMES = {
    'underdamped (ζ = 0.1)': { m: 1, c: 2, k: 100 },
    'critically damped (ζ = 1)': { m: 1, c: 20, k: 100 },
    'overdamped (ζ = 3)': { m: 1, c: 60, k: 100 },
  };

  for (const [name, osc] of Object.entries(REGIMES)) {
    it(`matches the exact solution: ${name}`, () => {
      const { t, y } = integrate(oscillatorDerivative(osc), [x0, v0], 0, dt, steps);
      const worstError = Math.max(
        ...t.map((tn, n) => Math.abs(y[n][0] - exactDisplacement(osc, x0, v0, tn))),
      );
      expect(worstError).toBeLessThan(1e-9); // [m]; the motion itself is ~1 cm
    });
  }

  it('keeps the energy constant when there is no damping', () => {
    const osc = { m: 1, c: 0, k: 100 };
    const { y } = integrate(oscillatorDerivative(osc), [x0, v0], 0, dt, 10 * steps);
    const E0 = oscillatorEnergy(osc, x0, v0);
    const E = oscillatorEnergy(osc, y[y.length - 1][0], y[y.length - 1][1]);
    expect(Math.abs(E - E0) / E0).toBeLessThan(1e-8); // after ~16 periods
  });

  it('never gains energy when there is damping', () => {
    const osc = { m: 1, c: 2, k: 100 };
    const { y } = integrate(oscillatorDerivative(osc), [x0, v0], 0, dt, steps);
    const energies = y.map(([x, v]) => oscillatorEnergy(osc, x, v));
    for (let n = 1; n < energies.length; n++) {
      expect(energies[n]).toBeLessThanOrEqual(energies[n - 1]);
    }
  });
});
