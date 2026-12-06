import { describe, expect, it } from 'vitest';
import { createSpringRun } from './engine.js';
import { defaultValues, toSI } from '../shared/parameters.js';
import { blowGeometry } from '../../physics/geometry.js';
import { peakForce } from '../../physics/impact.js';
import { SKULL_STIFFNESS } from '../../physics/directImpact.js';
import { BRAIN_RADIUS } from '../shared/parameters.js';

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

describe('direct impact run', () => {
  /** Run until time t [s]; returns the frames. @param {Record<string, number>} p @param {number} t */
  const runUntil = (p, t) => {
    const run = createSpringRun(p, 'directImpact');
    const frames = [run.firstFrame()];
    while (frames[frames.length - 1].time < t - 1e-12) frames.push(run.nextFrame());
    return { run, frames };
  };

  it('the hit point is dented by δ = F₀/k_s at half the contact time', () => {
    // Default blow: from the left, centered, so the hit point is the mesh node at +y.
    const { run, frames } = runUntil(si, si.contactDuration / 2);
    const { restPositions: rest, nodeCount: N } = run.topology;
    let hit = 0;
    for (let n = 0; n < N; n++) if (rest[3 * n + 1] > rest[3 * hit + 1]) hit = n;
    expect(rest[3 * hit + 1]).toBeCloseTo(BRAIN_RADIUS, 6);
    const expected = peakForce(run.summary.impulse, si.contactDuration) / SKULL_STIFFNESS;
    const frame = frames[frames.length - 1];
    expect(frame.displacement[hit]).toBeCloseTo(expected, 6); // within 1 µm
  });

  it('stays local and small: no node leaves the brain, strain stays in the few-% range', () => {
    const { frames } = runUntil(si, 0.1);
    for (const fr of frames) {
      expect(fr.maxDisplacement).toBeLessThan(0.002); // < 2 mm
      expect(fr.maxStrain).toBeLessThan(0.1);
    }
  });

  it('a full guard or a miss makes no dent', () => {
    for (const p of [
      { ...si, guard: 1 },
      { ...si, offset: 2 * BRAIN_RADIUS },
    ]) {
      const { frames } = runUntil(p, 0.03);
      for (const fr of frames) expect(fr.maxDisplacement).toBeLessThan(1e-8); // float rounding only
    }
  });
});
