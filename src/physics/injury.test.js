import { describe, expect, it } from 'vitest';
import {
  AXONAL_INJURY_STRAIN,
  engineeringFromLagrangian,
  lagrangianFromEngineering,
} from './injury.js';

describe('strain measures', () => {
  it('match the definitions for a 20 % stretch (λ = 1.2)', () => {
    // ε = λ − 1 = 0.2,  E = ½(λ² − 1) = ½(1.44 − 1) = 0.22
    expect(lagrangianFromEngineering(0.2)).toBeCloseTo(0.22, 12);
    expect(engineeringFromLagrangian(0.22)).toBeCloseTo(0.2, 12);
  });

  it('agree for small strains (E ≈ ε)', () => {
    expect(lagrangianFromEngineering(1e-4)).toBeCloseTo(1e-4, 7);
  });

  it('convert back and forth, also in compression', () => {
    for (const eps of [-0.3, -0.05, 0, 0.1, 0.5]) {
      expect(engineeringFromLagrangian(lagrangianFromEngineering(eps))).toBeCloseTo(eps, 12);
    }
  });
});

describe('axonal injury threshold', () => {
  it('is E = 0.18 expressed as engineering strain: √1.36 − 1 ≈ 0.166', () => {
    expect(AXONAL_INJURY_STRAIN).toBeCloseTo(Math.sqrt(1.36) - 1, 12);
    expect(AXONAL_INJURY_STRAIN).toBeCloseTo(0.166, 3);
  });
});
