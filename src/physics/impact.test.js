import { describe, expect, it } from 'vitest';
import {
  collisionImpulse,
  headKick,
  peakForce,
  pulseForce,
  pulseFraction,
  pulseFractionIntegral,
  pulseFractionRate,
} from './impact.js';

const T = 0.01; // [s]

describe('collisionImpulse', () => {
  it('J = m_f·m_t/(m_f + m_t)·v', () => {
    // 1.2 kg fist at 8 m/s into a 4.8 kg head: μ = 0.96 kg → J = 7.68 N·s
    expect(collisionImpulse(1.2, 8, 4.8)).toBeCloseTo(7.68, 12);
  });

  it('approaches m_f·v for a very heavy target (the fist simply stops)', () => {
    expect(collisionImpulse(1.2, 8, 1e9)).toBeCloseTo(9.6, 6);
  });
});

describe('half-sine pulse', () => {
  const J = 7.68;

  it('peaks at F₀ = πJ/(2T) in the middle of the contact', () => {
    expect(pulseForce(J, T, T / 2)).toBeCloseTo(peakForce(J, T), 9);
    expect(peakForce(J, T)).toBeCloseTo((Math.PI * J) / (2 * T), 12);
  });

  it('is zero before and after contact', () => {
    expect(pulseForce(J, T, -0.001)).toBe(0);
    expect(pulseForce(J, T, T + 0.001)).toBe(0);
  });

  it('delivers exactly the impulse J (midpoint rule, 10⁴ slices)', () => {
    const n = 10_000;
    let area = 0;
    for (let i = 0; i < n; i++) area += pulseForce(J, T, ((i + 0.5) * T) / n) * (T / n);
    expect(area).toBeCloseTo(J, 6);
  });
});

describe('pulse fraction s(t), its rate and its integral', () => {
  const h = 1e-7;

  it('goes from 0 to 1 over the contact', () => {
    expect(pulseFraction(T, 0)).toBe(0);
    expect(pulseFraction(T, T / 2)).toBeCloseTo(0.5, 12);
    expect(pulseFraction(T, T)).toBe(1);
    expect(pulseFraction(T, 5 * T)).toBe(1);
  });

  it('ṡ is the derivative of s, and S is the integral of s', () => {
    for (const t of [0.1 * T, 0.5 * T, 0.9 * T, 2 * T]) {
      const dsdt = (pulseFraction(T, t + h) - pulseFraction(T, t - h)) / (2 * h);
      const dSdt = (pulseFractionIntegral(T, t + h) - pulseFractionIntegral(T, t - h)) / (2 * h);
      expect(pulseFractionRate(T, t)).toBeCloseTo(dsdt, 3);
      expect(dSdt).toBeCloseTo(pulseFraction(T, t), 6);
    }
  });

  it('ṡ = F/J', () => {
    expect(pulseFractionRate(T, 0.3 * T)).toBeCloseTo(pulseForce(2, T, 0.3 * T) / 2, 9);
  });
});

describe('headKick', () => {
  const direction = /** @type {[number, number, number]} */ ([-1, 0, 0]); // blow from the front

  it('a centered blow only pushes: Δv = J/M along the blow, no spin', () => {
    const { deltaV, deltaOmega } = headKick({
      J: 9,
      direction,
      offsetVector: [0, 0, 0],
      headMass: 4.5,
      headInertia: 0.02,
    });
    expect(deltaV).toEqual([-2, 0, 0]);
    expect(deltaOmega.map(Math.abs)).toEqual([0, 0, 0]);
  });

  it('an off-center blow also spins: Δω = J·(o × d̂)/I', () => {
    // Blow from the front, passing 3 cm to the left (+y): it pushes the left cheek backward, so
    // the face turns to its left, i.e. counter-clockwise seen from above → positive about +z.
    const { deltaOmega } = headKick({
      J: 9,
      direction,
      offsetVector: [0, 0.03, 0],
      headMass: 4.5,
      headInertia: 0.02,
    });
    // o × d̂ = (0, 0.03, 0) × (−1, 0, 0) = (0, 0, 0.03)
    expect(deltaOmega[0]).toBeCloseTo(0, 12);
    expect(deltaOmega[1]).toBeCloseTo(0, 12);
    expect(deltaOmega[2]).toBeCloseTo((9 * 0.03) / 0.02, 12);
  });
});
