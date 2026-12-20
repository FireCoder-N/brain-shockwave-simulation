import { describe, expect, it } from 'vitest';
import { createSpringRun } from './engine.js';
import { defaultValues, toSI } from '../shared/parameters.js';
import { blowGeometry } from '../../physics/geometry.js';

const si = toSI(defaultValues());

describe('spring-network run', () => {
  it('starts at rest: the first frame has no displacement', () => {
    const frame = createSpringRun(si).firstFrame();
    expect(frame.time).toBe(0);
    expect(frame.maxDisplacement).toBeLessThan(1e-8); // 32-bit float rounding only
    expect(frame.maxStrain).toBeLessThan(1e-12);
  });

  it('the outer surface stays glued to the skull', () => {
    const run = createSpringRun(si);
    const { surfaceFaces } = run.topology;
    for (let i = 0; i < 40; i++) {
      const frame = run.nextFrame();
      for (const n of surfaceFaces) expect(frame.displacement[n]).toBeLessThan(1e-6); // < 1 µm
    }
  });

  it('the inside lags behind and deforms, by a few millimeters', () => {
    const run = createSpringRun(si);
    let maxDisplacement = 0;
    for (let i = 0; i < 80; i++)
      maxDisplacement = Math.max(maxDisplacement, run.nextFrame().maxDisplacement);
    expect(maxDisplacement).toBeGreaterThan(1e-4); // > 0.1 mm
    expect(maxDisplacement).toBeLessThan(0.02); // < 2 cm
  });

  it('once the blow is over, the brain moves with the head: p → m_brain·(J/M)·d̂', () => {
    // A central blow (no offset) gives the head a pure translation Δv = J/M along d̂. When the
    // brain's oscillation has died down, every node moves at Δv, so Σ m·v = m_brain·Δv.
    const run = createSpringRun(si);
    while (run.nextFrame().time < 0.1);
    const { direction } = blowGeometry({
      theta: si.impactPolar,
      phi: si.impactAzimuth,
      offset: 0,
      offsetDirection: 0,
      radius: 1,
    });
    const brainMass = run.brainMass;
    const deltaV = run.summary.impulse / si.headMass;
    const p = run.momentum();
    const expected = brainMass * deltaV;
    // Within 1 %: a faint oscillation is still left after 100 ms.
    direction.forEach((d, i) =>
      expect(Math.abs(p[i] - expected * d)).toBeLessThan(0.01 * expected),
    );
  });

  it('reports the peak contact force F₀ = πJ/(2T)', () => {
    const { summary } = createSpringRun(si);
    expect(summary.peakForce).toBeCloseTo(
      (Math.PI * summary.impulse) / (2 * si.contactDuration),
      9,
    );
  });
});
