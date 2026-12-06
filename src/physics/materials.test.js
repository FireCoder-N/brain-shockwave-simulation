import { describe, expect, it } from 'vitest';
import { longitudinalWaveSpeed, shearWaveSpeed } from './materials.js';

describe('shearWaveSpeed', () => {
  it('computes c_s = √(G/ρ)', () => {
    // G = 2400 Pa, ρ = 1040 kg/m³  →  √(2.3077) ≈ 1.519 m/s
    expect(shearWaveSpeed(2400, 1040)).toBeCloseTo(1.519, 3);
  });

  it('doubles when the material is four times stiffer', () => {
    expect(shearWaveSpeed(4 * 2400, 1040)).toBeCloseTo(2 * shearWaveSpeed(2400, 1040), 12);
  });
});

describe('longitudinalWaveSpeed', () => {
  it('reduces to the sound speed √(K/ρ) of a fluid when G = 0', () => {
    // Water: K ≈ 2.2 GPa, ρ = 1000 kg/m³  →  ≈ 1483 m/s
    expect(longitudinalWaveSpeed(2.2e9, 0, 1000)).toBeCloseTo(Math.sqrt(2.2e6), 9);
  });

  it('includes the shear stiffness as 4G/3', () => {
    // K = 0, G = 3 Pa, ρ = 1 kg/m³  →  √(4) = 2 m/s
    expect(longitudinalWaveSpeed(0, 3, 1)).toBeCloseTo(2, 12);
  });

  it('is far faster than the shear wave in nearly incompressible tissue (K ≫ G)', () => {
    const [K, G, rho] = [2.2e9, 2400, 1040];
    expect(longitudinalWaveSpeed(K, G, rho) / shearWaveSpeed(G, rho)).toBeGreaterThan(500);
  });
});
