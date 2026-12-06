import { describe, expect, it } from 'vitest';
import { createSpringRun } from './engine.js';
import { CONTACT_DURATION, defaultValues, toSI } from '../shared/parameters.js';
import { blowGeometry } from '../../physics/geometry.js';

const si = toSI(defaultValues());

describe('spring-network run', () => {
  it('starts at rest: the first frame has no displacement', () => {
    const frame = createSpringRun({ si, loading: 'skull' }).firstFrame();
    expect(frame.time).toBe(0);
    expect(frame.maxDisplacement).toBeLessThan(1e-8); // 32-bit float rounding only
    expect(frame.maxStrain).toBeLessThan(1e-12);
  });

  it('skull mode: the outer surface stays glued to the skull', () => {
    const run = createSpringRun({ si, loading: 'skull' });
    const { surfaceFaces } = run.topology;
    for (let i = 0; i < 40; i++) {
      const frame = run.nextFrame();
      for (const n of surfaceFaces) expect(frame.displacement[n]).toBeLessThan(1e-6); // < 1 µm
    }
  });

  it('skull mode: the inside lags behind and deforms, by a few millimeters', () => {
    const run = createSpringRun({ si, loading: 'skull' });
    let maxDisplacement = 0;
    for (let i = 0; i < 80; i++)
      maxDisplacement = Math.max(maxDisplacement, run.nextFrame().maxDisplacement);
    expect(maxDisplacement).toBeGreaterThan(1e-4); // > 0.1 mm
    expect(maxDisplacement).toBeLessThan(0.02); // < 2 cm
  });

  it('direct mode: after the contact, the brain carries exactly the impulse J along the blow', () => {
    const run = createSpringRun({ si, loading: 'direct' });
    while (run.nextFrame().time < CONTACT_DURATION + 0.002);
    const { direction } = blowGeometry({
      theta: si.impactPolar,
      phi: si.impactAzimuth,
      offset: si.offset,
      offsetDirection: si.offsetDirection,
      radius: 1,
    });
    const p = run.momentum();
    const J = run.summary.impulse;
    direction.forEach((d, i) => expect(p[i]).toBeCloseTo(J * d, 6));
  });

  it('reports the peak contact force F₀ = πJ/(2T)', () => {
    const { summary } = createSpringRun({ si, loading: 'skull' });
    expect(summary.peakForce).toBeCloseTo((Math.PI * summary.impulse) / (2 * CONTACT_DURATION), 9);
  });
});
