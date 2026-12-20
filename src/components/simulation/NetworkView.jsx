import { useEffect, useLayoutEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { heatColor } from '../../simulations/shared/colormap.js';
import { BRAIN_RADIUS } from '../../simulations/shared/parameters.js';

/** Scene units: the brain radius is 1. */
const TO_SCENE = 1 / BRAIN_RADIUS;
const NODE_RADIUS = 0.035; // [scene units]

/** @typedef {import('../../simulations/springNetwork/engine.js').Topology} Topology */
/** @typedef {import('../../simulations/springNetwork/engine.js').Frame} Frame */

const scratchColor = new THREE.Color();
const scratchMatrix = new THREE.Matrix4();

/**
 * Write the heat color for t ∈ [0, 1] into a color array (three.js works in linear color).
 * @param {Float32Array} out @param {number} index @param {number} t
 */
function writeHeat(out, index, t) {
  const [r, g, b] = heatColor(t);
  scratchColor.setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);
  out[3 * index] = scratchColor.r;
  out[3 * index + 1] = scratchColor.g;
  out[3 * index + 2] = scratchColor.b;
}

/**
 * Copy one frame into the GPU buffers of the surface, the interior balls and the spring lines.
 * (A plain function: three.js objects are mutable by design, and React's rules for hook
 * values do not apply here.)
 *
 * @param {object} buffers
 * @param {THREE.BufferGeometry} buffers.surface
 * @param {THREE.InstancedMesh} buffers.balls
 * @param {THREE.BufferGeometry} buffers.lines
 * @param {Int32Array} buffers.interior  Node index of each ball
 * @param {Topology} topology
 * @param {Frame | null} frame
 * @param {'strain' | 'displacement'} display
 * @param {{ displacement: number, strain: number }} maxima
 */
function writeFrame({ surface, balls, lines, interior }, topology, frame, display, maxima) {
  const { nodeCount: N, springA, springB } = topology;
  const positions = frame?.positions ?? topology.restPositions;
  const scale = (/** @type {number} */ value, /** @type {number} */ top) =>
    top > 0 ? value / top : 0;

  // Node positions (scene units) and heat by displacement.
  const surfacePosition = /** @type {Float32Array} */ (surface.attributes.position.array);
  const surfaceColor = /** @type {Float32Array} */ (surface.attributes.color.array);
  for (let n = 0; n < N; n++) {
    for (let i = 0; i < 3; i++) surfacePosition[3 * n + i] = positions[3 * n + i] * TO_SCENE;
    writeHeat(surfaceColor, n, scale(frame?.displacement[n] ?? 0, maxima.displacement));
  }
  surface.attributes.position.needsUpdate = true;
  surface.attributes.color.needsUpdate = true;
  surface.computeVertexNormals();
  surface.computeBoundingSphere();

  const ballColor = /** @type {Float32Array} */ (balls.instanceColor?.array);
  interior.forEach((n, i) => {
    scratchMatrix.makeTranslation(
      surfacePosition[3 * n],
      surfacePosition[3 * n + 1],
      surfacePosition[3 * n + 2],
    );
    balls.setMatrixAt(i, scratchMatrix);
    for (let c = 0; c < 3; c++) ballColor[3 * i + c] = surfaceColor[3 * n + c];
  });
  balls.instanceMatrix.needsUpdate = true;
  if (balls.instanceColor) balls.instanceColor.needsUpdate = true;
  balls.computeBoundingSphere();

  // Springs: heat by |strain|.
  const linePosition = /** @type {Float32Array} */ (lines.attributes.position.array);
  const lineColor = /** @type {Float32Array} */ (lines.attributes.color.array);
  const values = frame?.strain;
  const top = maxima.strain;
  for (let e = 0; e < springA.length; e++) {
    const [a, b] = [springA[e], springB[e]];
    for (let i = 0; i < 3; i++) {
      linePosition[6 * e + i] = surfacePosition[3 * a + i];
      linePosition[6 * e + 3 + i] = surfacePosition[3 * b + i];
    }
    const t = scale(Math.abs(values?.[e] ?? 0), top);
    writeHeat(lineColor, 2 * e, t);
    writeHeat(lineColor, 2 * e + 1, t);
  }
  lines.attributes.position.needsUpdate = true;
  lines.attributes.color.needsUpdate = true;
  lines.computeBoundingSphere();
}

/**
 * Clipping planes of the cut view (see Scene3D): `half` removes the half facing the camera,
 * `slab` keeps only a thin slice through the center.
 * @typedef {{ half: THREE.Plane[], slab: THREE.Plane[] }} CutPlanes
 */

/** @type {THREE.Plane[]} */
const NO_PLANES = [];

/**
 * Give the balls' material the cut planes (outside the component: three.js objects are mutable).
 * @param {THREE.InstancedMesh} balls @param {THREE.Plane[]} planes
 */
function clipBalls(balls, planes) {
  /** @type {THREE.Material} */ (balls.material).clippingPlanes = planes;
}

/**
 * Draws the simulated brain mesh for one frame:
 * - strain:        springs colored by |strain| (with the cut: a one-layer slice)
 * - displacement:  translucent surface + interior nodes colored by displacement
 *                  (with the cut: the far half)
 *
 * @param {object} props
 * @param {Topology} props.topology
 * @param {Frame | null} props.frame  null = at rest
 * @param {'strain' | 'displacement'} props.display
 * @param {{ displacement: number, strain: number }} props.maxima  Color-scale tops
 * @param {string} props.neutralColor  Surface color when it isn't heat-colored
 * @param {CutPlanes | null} props.cut  Cut planes, or null for the whole brain
 */
export default function NetworkView({ topology, frame, display, maxima, neutralColor, cut }) {
  const invalidate = useThree((state) => state.invalidate);
  const { nodeCount: N, shellOf, springA, surfaceFaces } = topology;

  // Outer surface: one vertex per node (interior ones are simply not used by the index).
  const surface = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * N), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(3 * N), 3));
    g.setIndex(new THREE.BufferAttribute(Uint32Array.from(surfaceFaces), 1));
    return g;
  }, [N, surfaceFaces]);

  // Interior nodes as small balls (one instanced mesh: a single draw call).
  const interior = useMemo(() => {
    const outerShell = Math.max(...shellOf);
    return Int32Array.from({ length: N }, (_, n) => n).filter((n) => shellOf[n] < outerShell);
  }, [N, shellOf]);
  const balls = useMemo(() => {
    const mesh = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(NODE_RADIUS, 1),
      new THREE.MeshLambertMaterial(),
      interior.length,
    );
    mesh.instanceColor = new THREE.InstancedBufferAttribute(
      new Float32Array(3 * interior.length),
      3,
    );
    return mesh;
  }, [interior]);

  // Springs as line segments (two vertices each).
  const lines = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6 * springA.length), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(6 * springA.length), 3));
    return g;
  }, [springA]);

  useEffect(
    () => () => {
      surface.dispose();
      lines.dispose();
      balls.geometry.dispose();
      /** @type {THREE.Material} */ (balls.material).dispose();
      balls.dispose();
    },
    [surface, lines, balls],
  );

  const halfPlanes = cut ? cut.half : NO_PLANES;
  const slabPlanes = cut ? cut.slab : NO_PLANES;
  useLayoutEffect(() => {
    clipBalls(balls, halfPlanes);
    invalidate();
  }, [balls, halfPlanes, invalidate]);

  // Copy the frame into the GPU buffers.
  useLayoutEffect(() => {
    writeFrame({ surface, balls, lines, interior }, topology, frame, display, maxima);
    invalidate();
  }, [frame, display, maxima, topology, surface, balls, interior, lines, invalidate]);

  return display === 'displacement' ? (
    <>
      <primitive object={balls} />
      <mesh geometry={surface}>
        <meshLambertMaterial
          vertexColors
          transparent
          opacity={0.3}
          depthWrite={false}
          side={THREE.DoubleSide}
          clippingPlanes={halfPlanes}
        />
      </mesh>
    </>
  ) : (
    <>
      <lineSegments geometry={lines}>
        <lineBasicMaterial vertexColors clippingPlanes={slabPlanes} />
      </lineSegments>
      <mesh geometry={surface}>
        <meshLambertMaterial
          color={neutralColor}
          transparent
          opacity={0.15}
          depthWrite={false}
          side={THREE.DoubleSide}
          clippingPlanes={halfPlanes}
        />
      </mesh>
    </>
  );
}
