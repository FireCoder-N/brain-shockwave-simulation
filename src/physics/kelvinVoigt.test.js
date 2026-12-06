import { describe, expect, it } from 'vitest';
import { kelvinVoigtForce, kelvinVoigtStress } from './kelvinVoigt.js';

describe('kelvinVoigtForce', () => {
  it('is a plain spring (Hooke) when there is no damper', () => {
    expect(kelvinVoigtForce(100, 0, 0.02, 5)).toBeCloseTo(2, 12); // 100 N/m × 0.02 m
  });

  it('is a plain damper when there is no spring', () => {
    expect(kelvinVoigtForce(0, 3, 0.02, 0.5)).toBeCloseTo(1.5, 12); // 3 N·s/m × 0.5 m/s
  });

  it('adds the spring and damper forces', () => {
    expect(kelvinVoigtForce(100, 3, 0.02, 0.5)).toBeCloseTo(3.5, 12);
  });

  it('is tension when stretched and compression when squeezed', () => {
    expect(kelvinVoigtForce(100, 3, 0.01, 0)).toBeGreaterThan(0);
    expect(kelvinVoigtForce(100, 3, -0.01, 0)).toBeLessThan(0);
  });

  it('resists the motion: the damper force opposes a shrinking element', () => {
    // At rest length but being squeezed: only the damper acts, and it pushes back.
    expect(kelvinVoigtForce(100, 3, 0, -0.5)).toBeLessThan(0);
  });
});

describe('kelvinVoigtStress', () => {
  it('computes σ = E·ε + η·ε̇', () => {
    // E = 2 kPa, ε = 1 %, η = 5 Pa·s, ε̇ = 4 /s  →  20 + 20 = 40 Pa
    expect(kelvinVoigtStress(2000, 5, 0.01, 4)).toBeCloseTo(40, 12);
  });
});
