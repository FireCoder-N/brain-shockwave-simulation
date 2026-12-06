import { describe, expect, it } from 'vitest';
import { attachedPoint, rotate, skullState, toSkullFrame } from './rigidMotion.js';

/** @param {number[]} actual @param {number[]} expected @param {number} [digits] */
const expectVec = (actual, expected, digits = 9) =>
  expected.forEach((e, i) => expect(actual[i]).toBeCloseTo(e, digits));

describe('rotate (Rodrigues)', () => {
  it('turns x into y by +90° about z', () => {
    expectVec(rotate([1, 0, 0], [0, 0, 1], Math.PI / 2), [0, 1, 0]);
  });

  it('keeps the length and leaves the axis itself unchanged', () => {
    const k = /** @type {[number, number, number]} */ ([1, 2, 2].map((x) => x / 3));
    const v = rotate([0.3, -0.1, 0.7], k, 1.234);
    expect(Math.hypot(...v)).toBeCloseTo(Math.hypot(0.3, -0.1, 0.7), 12);
    expectVec(rotate(k, k, 0.8), k);
  });
});

describe('skull motion', () => {
  const kick = {
    deltaV: /** @type {[number, number, number]} */ ([-2, 0, 0]),
    deltaOmega: /** @type {[number, number, number]} */ ([0, 0, 15]),
    duration: 0.01,
  };
  const r0 = /** @type {[number, number, number]} */ ([0.05, 0.02, -0.03]);
  const h = 1e-6;
  const at = (/** @type {number} */ t) => attachedPoint(skullState(kick, t), r0);

  it('starts at rest in place', () => {
    const p = at(0);
    expectVec(p.x, r0, 12);
    expectVec(p.v, [0, 0, 0], 12);
  });

  it('velocity is the derivative of position, acceleration that of velocity', () => {
    for (const t of [0.002, 0.005, 0.009, 0.03]) {
      const dxdt = at(t + h).x.map((x, i) => (x - at(t - h).x[i]) / (2 * h));
      const dvdt = at(t + h).v.map((v, i) => (v - at(t - h).v[i]) / (2 * h));
      expectVec(at(t).v, dxdt, 5);
      expectVec(at(t).a, dvdt, 2);
    }
  });

  it('after the contact the center moves at Δv and the skull spins at |Δω|', () => {
    const s = skullState(kick, 0.05);
    expectVec(s.velocity, kick.deltaV, 12);
    expect(s.omega).toBeCloseTo(15, 12);
    expectVec(s.acceleration, [0, 0, 0], 12);
  });

  it('keeps every attached point at a fixed distance from the center (rigid)', () => {
    const s = skullState(kick, 0.02);
    const p = at(0.02);
    expect(Math.hypot(...p.x.map((x, i) => x - s.center[i]))).toBeCloseTo(Math.hypot(...r0), 12);
  });

  it('toSkullFrame undoes the motion', () => {
    const s = skullState(kick, 0.037);
    expectVec(toSkullFrame(s, at(0.037).x), r0, 12);
  });
});
