/**
 * Spring-network simulation of a blow to the head: turns the panel's parameters into a series
 * of frames (one every FRAME_DT) for the 3D view and the readouts.
 *
 * Pure JavaScript (no React, no DOM), so it runs in a Web Worker and in tests alike.
 *
 * How the punch reaches the brain: the brain's outer surface is glued to a rigid skull. The fist
 * hits the whole head (mass M, inertia I), which gains Δv = J/M and, for an off-center blow, a
 * spin Δω = J·(o × d̂)/I (impact.js), following the force pulse (rigidMotion.js). The brain's
 * inside lags behind and catches up through its springs.
 *
 * What the frames show is the motion RELATIVE to the head: positions are expressed in the
 * skull's own frame, so the view stays still and shows deformation instead of the whole head
 * flying away.
 */

import { blowGeometry } from '../../physics/geometry.js';
import { collisionImpulse, headKick, peakForce } from '../../physics/impact.js';
import { rk4Step } from '../../physics/integrators.js';
import { attachedPoint, skullState, toSkullFrame } from '../../physics/rigidMotion.js';
import { buildShellMesh } from '../../physics/shellMesh.js';
import {
  networkDerivative,
  springConstants,
  springMeasures,
  stableTimeStep,
} from '../../physics/springNetwork.js';
import { BRAIN_RADIUS, headInertia } from '../shared/parameters.js';
import { FRAME_DT } from '../shared/playback.js';

/** @typedef {[number, number, number]} Vec3 */

/**
 * @typedef {object} Frame
 * @property {number} time                 [s]
 * @property {Float32Array} positions      Node positions relative to the head [m]
 * @property {Float32Array} displacement   Distance of each node from its rest place [m]
 * @property {Float32Array} strain         Spring strain ε [-]
 * @property {number} maxDisplacement      [m]
 * @property {number} maxStrain            Largest |ε| [-]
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
 * @param {Record<string, number>} si  Parameters in SI units (see toSI in parameters.js)
 */
export function createSpringRun(si) {
  // --- Mesh and material ------------------------------------------------------------------
  const mesh = brainMesh(si);
  const { nodeCount: N, positions: rest, masses, outerNodes } = mesh;
  const { k, c } = springConstants(mesh.restLength, si.shearModulus, si.viscosity);

  // --- The blow ---------------------------------------------------------------------------
  const blow = blowGeometry({
    theta: si.impactPolar,
    phi: si.impactAzimuth,
    offset: si.offset,
    offsetDirection: si.offsetDirection,
    radius: BRAIN_RADIUS,
  });
  const T = si.contactDuration; // contact duration [s]
  const M = si.headMass; // head mass [kg]
  // J_eff = (1 − g)·μ·v
  const J = (1 - si.guard) * collisionImpulse(si.fistMass, si.punchSpeed, M);

  // The head's motion after the kick, and the outer nodes that ride along with the skull.
  const { deltaV, deltaOmega } = headKick({
    J,
    direction: blow.direction,
    offsetVector: blow.offsetVector,
    headMass: M,
    headInertia: headInertia(M),
  });
  const kick = { deltaV, deltaOmega, duration: T };
  const anchors = Array.from(
    outerNodes,
    (n) => /** @type {Vec3} */ ([rest[3 * n], rest[3 * n + 1], rest[3 * n + 2]]),
  );
  // The skull state is the same for all nodes at one time: compute it once per time value.
  let cachedTime = NaN;
  let skull = skullState(kick, 0);
  /** @type {import('../../physics/springNetwork.js').Driver} */
  const driver = {
    nodes: outerNodes,
    motion: (t, i) => {
      if (t !== cachedTime) {
        skull = skullState(kick, t);
        cachedTime = t;
      }
      return attachedPoint(skull, anchors[i]);
    },
  };

  const f = networkDerivative({ network: mesh, k, c, driver });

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

    const skullNow = skullState(kick, time);
    for (let n = 0; n < N; n++) {
      const x = /** @type {Vec3} */ ([y[3 * n], y[3 * n + 1], y[3 * n + 2]]);
      positions.set(toSkullFrame(skullNow, x), 3 * n);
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

    const strain = Float32Array.from(springMeasures(mesh, k, c, y).strain);
    const maxStrain = strain.reduce((m, v) => Math.max(m, Math.abs(v)), 0);

    return { time, positions, displacement, strain, maxDisplacement, maxStrain };
  }

  return {
    topology: topologyOf(mesh),
    /** Total brain mass Σ m [kg]. */
    brainMass: masses.reduce((sum, m) => sum + m, 0),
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
