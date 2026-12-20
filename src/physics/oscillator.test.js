import { describe, expect, it } from 'vitest';
import {
  dampingRatio,
  exactDisplacement,
  naturalFrequency,
  oscillatorDerivative,
  oscillatorEnergy,
} from './oscillator.js';

// m = 1 kg, k = 100 N/m  →  ω₀ = 10 rad/s, and c = 20·ζ N·s/m.
const underdamped = { m: 1, c: 2, k: 100 }; //  ζ = 0.1
const critical = { m: 1, c: 20, k: 100 }; //    ζ = 1
const overdamped = { m: 1, c: 60, k: 100 }; //  ζ = 3
const REGIMES = { underdamped, critical, overdamped };

const x0 = 0.01; // [m]
const v0 = 0.5; //  [m/s]

describe('oscillator constants', () => {
  it('ω₀ = √(k/m)', () => {
    expect(naturalFrequency({ m: 4, c: 0, k: 100 })).toBeCloseTo(5, 12);
  });

  it('ζ = c / (2√(k·m))', () => {
    expect(dampingRatio(underdamped)).toBeCloseTo(0.1, 12);
    expect(dampingRatio(critical)).toBeCloseTo(1, 12);
    expect(dampingRatio(overdamped)).toBeCloseTo(3, 12);
  });
});

describe('oscillatorDerivative', () => {
  it('returns [v, a] with a = (−k·x − c·v) / m', () => {
    const f = oscillatorDerivative({ m: 2, c: 4, k: 100 });
    const [xDot, vDot] = f(0, [0.1, 3]);
    expect(xDot).toBe(3);
    expect(vDot).toBeCloseTo((-100 * 0.1 - 4 * 3) / 2, 12); // −11 m/s²
  });
});

describe('oscillatorEnergy', () => {
  it('E = ½mv² + ½kx²', () => {
    expect(oscillatorEnergy({ m: 2, c: 0, k: 100 }, 0.1, 3)).toBeCloseTo(9 + 0.5, 12);
  });
});

describe('exactDisplacement', () => {
  const h = 1e-4; // finite-difference step [s]

  for (const [name, osc] of Object.entries(REGIMES)) {
    describe(name, () => {
      const x = (/** @type {number} */ t) => exactDisplacement(osc, x0, v0, t);

      it('starts at x0 with velocity v0', () => {
        expect(x(0)).toBeCloseTo(x0, 12);
        // Central difference ≈ ẋ(0). Its own error is ~h²·x‴/6, a few 10⁻⁶ m/s for the fast
        // overdamped decay, so we check 4 decimals (v0 = 0.5 m/s).
        const v = (x(h) - x(-h)) / (2 * h);
        expect(v).toBeCloseTo(v0, 4);
      });

      it('satisfies m·ẍ + c·ẋ + k·x = 0', () => {
        for (const t of [0.05, 0.2, 0.5, 1]) {
          const xDot = (x(t + h) - x(t - h)) / (2 * h);
          const xDdot = (x(t + h) - 2 * x(t) + x(t - h)) / (h * h);
          const residual = osc.m * xDdot + osc.c * xDot + osc.k * x(t);
          // Compare with the size of the spring force at the start, k·x0 = 1 N.
          expect(Math.abs(residual)).toBeLessThan(1e-4);
        }
      });
    });
  }

  it('changes smoothly across critical damping (ζ = 1 ± 10⁻⁶)', () => {
    const cc = critical.c;
    for (const t of [0.1, 0.3]) {
      const atCritical = exactDisplacement(critical, x0, v0, t);
      const below = exactDisplacement({ ...critical, c: cc * (1 - 1e-6) }, x0, v0, t);
      const above = exactDisplacement({ ...critical, c: cc * (1 + 1e-6) }, x0, v0, t);
      expect(below).toBeCloseTo(atCritical, 7);
      expect(above).toBeCloseTo(atCritical, 7);
    }
  });

  it('oscillates only when underdamped', () => {
    const changesSign = (/** @type {import('./oscillator.js').Oscillator} */ osc) => {
      const samples = Array.from({ length: 200 }, (_, i) =>
        exactDisplacement(osc, x0, 0, i * 0.01),
      );
      return samples.some((s) => s < 0);
    };
    expect(changesSign(underdamped)).toBe(true);
    expect(changesSign(critical)).toBe(false);
    expect(changesSign(overdamped)).toBe(false);
  });
});
