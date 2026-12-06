/**
 * Spring-network simulation of a blow to the head: turns the panel's parameters into a series
 * of frames (one every FRAME_DT) for the 3D view and the readouts.
 *
 * Pure JavaScript (no React, no DOM), so it runs in a Web Worker and in tests alike.
 *
 * Two ways for the punch to reach the brain (the "loading" choice):
 *
 *   skull   The brain's outer surface is glued to a rigid skull. The fist hits the whole head
 *           (mass M, inertia I), which gains Δv = J/M and, for an off-center blow, a spin
 *           Δω = J·(o × d̂)/I (impact.js), following the force pulse (rigidMotion.js). The
 *           brain's inside lags behind and catches up through its springs.
 *
 *   direct  No skull: the force pulse F(t) pushes on the brain surface, spread evenly over the
 *           outer nodes within CONTACT_RADIUS of the hit point. The target of the collision is
 *           the brain alone.
 *
 * What the frames show is the motion RELATIVE to the head: in skull mode positions are
 * expressed in the skull's own frame; in direct mode the center of mass is subtracted. So the
 * view stays still and shows deformation instead of the whole head flying away.
 */

import { blowGeometry } from '../../physics/geometry.js';
import { collisionImpulse, headKick, peakForce, pulseForce } from '../../physics/impact.js';
import { rk4Step } from '../../physics/integrators.js';
import { attachedPoint, skullState, toSkullFrame } from '../../physics/rigidMotion.js';
import { buildShellMesh } from '../../physics/shellMesh.js';
import {
  networkDerivative,
  springConstants,
  springMeasures,
  stableTimeStep,
} from '../../physics/springNetwork.js';
import {
  BRAIN_RADIUS,
  CONTACT_DURATION,
  CONTACT_RADIUS,
  HEAD_INERTIA,
  HEAD_MASS,
} from '../shared/parameters.js';
import { FRAME_DT } from '../shared/playback.js';

/** @typedef {[number, number, number]} Vec3 */

/**
 * @typedef {object} Frame
 * @property {number} time                 [s]
 * @property {Float32Array} positions      Node positions relative to the head [m]
 * @property {Float32Array} displacement   Distance of each node from its rest place [m]
 * @property {Float32Array} strain         Spring strain ε [-]
 * @property {Float32Array} tension        Spring tension F [N]
 * @property {number} maxDisplacement      [m]
 * @property {number} maxStrain            Largest |ε| [-]
 * @property {number} maxTension           Largest |F| [N]
 */

/**
 * @typedef {object} Topology  What the 3D view needs to draw the mesh (fixed during a run).
 * @property {number} nodeCount
 * @property {Float32Array} restPositions  [m]
 * @property {Int32Array} shellOf
 * @property {Int32Array} springA
 * @property {Int32Array} springB
 * @property {Int32Array} surfaceFaces
 */

/** The brain mesh for the given parameters. @param {Record<string, number>} si */
function brainMesh(si) {
  return buildShellMesh({
    radius: BRAIN_RADIUS,
    shells: Math.round(si.layers),
    subdivisions: Math.round(si.resolution),
    density: si.density,
  });
}

/** @param {import('../../physics/shellMesh.js').ShellMesh} mesh @returns {Topology} */
function topologyOf(mesh) {
  return {
    nodeCount: mesh.nodeCount,
    restPositions: Float32Array.from(mesh.positions),
    shellOf: mesh.shellOf,
    springA: mesh.springA,
    springB: mesh.springB,
    surfaceFaces: mesh.surfaceFaces,
  };
}

/**
 * The mesh at rest, for drawing before any run.
 * @param {Record<string, number>} si
 * @returns {Topology}
 */
export function restTopology(si) {
  return topologyOf(brainMesh(si));
}

/**
 * @param {object} p
 * @param {Record<string, number>} p.si   Parameters in SI units (see toSI in parameters.js)
 * @param {string} p.loading              'skull' | 'direct'
 */
export function createSpringRun({ si, loading }) {
  // --- Mesh and material ------------------------------------------------------------------
  const mesh = brainMesh(si);
  const { nodeCount: N, positions: rest, masses, outerNodes } = mesh;
  const { k, c } = springConstants(mesh.restLength, si.shearModulus, si.viscosity);
  const brainMass = masses.reduce((sum, m) => sum + m, 0);

  // --- The blow ---------------------------------------------------------------------------
  const blow = blowGeometry({
    theta: si.impactPolar,
    phi: si.impactAzimuth,
    offset: si.offset,
    offsetDirection: si.offsetDirection,
    radius: BRAIN_RADIUS,
  });
  const T = CONTACT_DURATION;
  const targetMass = loading === 'skull' ? HEAD_MASS : brainMass;
  // J_eff = (1 − g)·μ·v
  const J = (1 - si.guard) * collisionImpulse(si.fistMass, si.punchSpeed, targetMass);

  /** @type {import('../../physics/springNetwork.js').Driver | undefined} */
  let driver;
  /** @type {((t: number, force: Float64Array) => void) | undefined} */
  let externalForce;
  /** @type {Parameters<typeof skullState>[0] | null} */
  let kick = null;

  if (loading === 'skull') {
    const { deltaV, deltaOmega } = headKick({
      J,
      direction: blow.direction,
      offsetVector: blow.offsetVector,
      headMass: HEAD_MASS,
      headInertia: HEAD_INERTIA,
    });
    kick = { deltaV, deltaOmega, duration: T };
    const skullKick = kick;
    const anchors = Array.from(
      outerNodes,
      (n) => /** @type {Vec3} */ ([rest[3 * n], rest[3 * n + 1], rest[3 * n + 2]]),
    );
    // The skull state is the same for all nodes at one time: compute it once per time value.
    let cachedTime = NaN;
    let skull = skullState(skullKick, 0);
    driver = {
      nodes: outerNodes,
      motion: (t, i) => {
        if (t !== cachedTime) {
          skull = skullState(skullKick, t);
          cachedTime = t;
        }
        return attachedPoint(skull, anchors[i]);
      },
    };
  } else {
    // Contact patch: outer nodes within CONTACT_RADIUS of the hit point (at least the nearest).
    const hit = blow.hitPoint ?? blow.offsetVector;
    const distance = (/** @type {number} */ n) =>
      Math.hypot(rest[3 * n] - hit[0], rest[3 * n + 1] - hit[1], rest[3 * n + 2] - hit[2]);
    let patch = Array.from(outerNodes).filter((n) => distance(n) <= CONTACT_RADIUS);
    if (patch.length === 0) {
      patch = [
        Array.from(outerNodes).reduce((best, n) => (distance(n) < distance(best) ? n : best)),
      ];
    }
    const d = blow.direction;
    externalForce = (t, force) => {
      const share = pulseForce(J, T, t) / patch.length; // each patch node gets F(t)/n
      for (const n of patch) {
        force[3 * n] += share * d[0];
        force[3 * n + 1] += share * d[1];
        force[3 * n + 2] += share * d[2];
      }
    };
  }

  const f = networkDerivative({ network: mesh, k, c, driver, externalForce });

  // --- Time stepping ----------------------------------------------------------------------
  // Whole RK4 steps per frame, each no larger than the stable step.
  const substeps = Math.max(1, Math.ceil(FRAME_DT / stableTimeStep(mesh, k, c)));
  const dt = FRAME_DT / substeps;

  let y = /** @type {Float64Array} */ (new Float64Array(6 * N));
  y.set(rest);
  let time = 0;
  let frameIndex = 0; // frame times are exact multiples of FRAME_DT: time = frameIndex·FRAME_DT

  /** Current state as a frame, positions relative to the head. @returns {Frame} */
  function frame() {
    const positions = new Float32Array(3 * N);
    const displacement = new Float32Array(N);

    if (kick) {
      const skull = skullState(kick, time);
      for (let n = 0; n < N; n++) {
        const x = /** @type {Vec3} */ ([y[3 * n], y[3 * n + 1], y[3 * n + 2]]);
        positions.set(toSkullFrame(skull, x), 3 * n);
      }
    } else {
      // Center of mass:  x_cm = Σ m·x / Σ m
      const cm = [0, 0, 0];
      for (let n = 0; n < N; n++) {
        for (let i = 0; i < 3; i++) cm[i] += (masses[n] * y[3 * n + i]) / brainMass;
      }
      for (let n = 0; n < N; n++) {
        for (let i = 0; i < 3; i++) positions[3 * n + i] = y[3 * n + i] - cm[i];
      }
    }

    let maxDisplacement = 0;
    for (let n = 0; n < N; n++) {
      displacement[n] = Math.hypot(
        positions[3 * n] - rest[3 * n],
        positions[3 * n + 1] - rest[3 * n + 1],
        positions[3 * n + 2] - rest[3 * n + 2],
      );
      maxDisplacement = Math.max(maxDisplacement, displacement[n]);
    }

    const measures = springMeasures(mesh, k, c, y);
    const strain = Float32Array.from(measures.strain);
    const tension = Float32Array.from(measures.tension);
    const maxAbs = (/** @type {Float32Array} */ a) =>
      a.reduce((m, v) => Math.max(m, Math.abs(v)), 0);

    return {
      time,
      positions,
      displacement,
      strain,
      tension,
      maxDisplacement,
      maxStrain: maxAbs(strain),
      maxTension: maxAbs(tension),
    };
  }

  return {
    topology: topologyOf(mesh),
    /** Summary numbers that are known before running. */
    summary: {
      impulse: J, // [N·s]
      peakForce: peakForce(J, T), // [N]
      substeps,
      dt, // [s]
    },
    /** The state at t = 0. */
    firstFrame: frame,
    /** Advance by one frame interval and return the new frame. @returns {Frame} */
    nextFrame() {
      const frameStart = time;
      for (let s = 0; s < substeps; s++) {
        y = rk4Step(f, frameStart + s * dt, y, dt);
      }
      frameIndex++;
      time = frameIndex * FRAME_DT;
      return frame();
    },
    /** Total momentum Σ m·v of the brain [kg·m/s] (for checks). @returns {Vec3} */
    momentum() {
      const p = /** @type {Vec3} */ ([0, 0, 0]);
      for (let n = 0; n < N; n++) {
        for (let i = 0; i < 3; i++) p[i] += masses[n] * y[3 * (N + n) + i];
      }
      return p;
    },
  };
}
