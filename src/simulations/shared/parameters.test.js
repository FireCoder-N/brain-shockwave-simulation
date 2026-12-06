import { describe, expect, it } from 'vitest';
import {
  BRAIN_RADIUS,
  NUMBER_PARAMETERS,
  PARAMETERS,
  PRESETS,
  defaultValues,
  matchPreset,
  presetValues,
  toSI,
} from './parameters.js';

describe('parameter definitions', () => {
  it('have unique ids and defaults inside their range', () => {
    expect(new Set(PARAMETERS.map((p) => p.id)).size).toBe(PARAMETERS.length);
    for (const p of NUMBER_PARAMETERS) {
      expect(p.min).toBeLessThan(p.max);
      expect(p.default).toBeGreaterThanOrEqual(p.min);
      expect(p.default).toBeLessThanOrEqual(p.max);
    }
  });

  it('presets only use known parameters, within range', () => {
    for (const preset of PRESETS) {
      for (const [id, value] of Object.entries(preset.values)) {
        const def = PARAMETERS.find((p) => p.id === id);
        expect(def, id).toBeDefined();
        if (def?.type === 'choice') {
          expect(def.options).toContain(value);
        } else {
          expect(value).toBeGreaterThanOrEqual(def?.min ?? -Infinity);
          expect(value).toBeLessThanOrEqual(def?.max ?? Infinity);
        }
      }
    }
  });

  it('choice parameters default to one of their options', () => {
    for (const p of PARAMETERS) {
      if (p.type === 'choice') expect(p.options).toContain(p.default);
    }
  });

  it('the brain radius gives the volume of a 1.341 kg brain at 1030 kg/m³', () => {
    // (4/3)πR³ = m / ρ  →  R ≈ 6.77 cm
    expect((4 / 3) * Math.PI * BRAIN_RADIUS ** 3).toBeCloseTo(1.341 / 1030, 9);
    expect(BRAIN_RADIUS).toBeCloseTo(0.0677, 4);
  });

  it('the largest offset still hits the head', () => {
    const offset = /** @type {import('./parameters.js').NumberParameter} */ (
      NUMBER_PARAMETERS.find((p) => p.id === 'offset')
    );
    expect(offset.max * offset.scale).toBeLessThan(BRAIN_RADIUS);
  });
});

describe('toSI', () => {
  it('converts display units to SI', () => {
    const si = toSI({
      ...defaultValues(),
      shearModulus: 2.4,
      guard: 50,
      impactPolar: 90,
      offset: 3,
    });
    expect(si.shearModulus).toBeCloseTo(2400); // kPa → Pa
    expect(si.guard).toBeCloseTo(0.5); // % → fraction
    expect(si.impactPolar).toBeCloseTo(Math.PI / 2); // ° → rad
    expect(si.offset).toBeCloseTo(0.03); // cm → m
  });
});

describe('matchPreset', () => {
  it('recognizes presets and falls back to custom', () => {
    expect(matchPreset(presetValues('jab'))).toBe('jab');
    expect(matchPreset(presetValues('hook'))).toBe('hook');
    expect(matchPreset({ ...presetValues('jab'), viscosity: 19 })).toBe('custom');
  });
});
