import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { GizmoHelper, GizmoViewport, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { blowGeometry, sphericalBasis } from '../../physics/geometry.js';
import { BRAIN_RADIUS } from '../../simulations/shared/parameters.js';
import { HEAT_STOPS } from '../../simulations/shared/colormap.js';
import useThemeColors from './useThemeColors.js';
import NetworkView from './NetworkView.jsx';
import SkullModel from './SkullModel.jsx';

// Scene uses the physics head frame directly: x = front, y = left, z = up.
THREE.Object3D.DEFAULT_UP.set(0, 0, 1);

const DEG = Math.PI / 180;

/** @typedef {import('./NetworkView.jsx').CutPlanes} CutPlanes */

const UP = new THREE.Vector3(0, 1, 0); // cylinder/cone geometry axis

/**
 * Solid arrow (cylinder shaft + cone head). WebGL lines are always 1 px wide, so solid
 * geometry keeps arrows visible at any zoom.
 * @param {{ origin: number[], dir: number[], length: number, color: string, radius?: number, head?: number }} props
 */
function Arrow({ origin, dir, length, color, radius = 0.02, head = 0.16 }) {
  const quaternion = useMemo(
    () => new THREE.Quaternion().setFromUnitVectors(UP, new THREE.Vector3(...dir).normalize()),
    [dir],
  );
  const shaft = Math.max(0, length - head);
  return (
    <group position={/** @type {[number, number, number]} */ (origin)} quaternion={quaternion}>
      <mesh position={[0, shaft / 2, 0]}>
        <cylinderGeometry args={[radius, radius, shaft, 12]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh position={[0, shaft + head / 2, 0]}>
        <coneGeometry args={[radius * 2.8, head, 20]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  );
}

/**
 * Point the cut planes at the camera. The cut goes through the center (the orbit target),
 * perpendicular to the viewing direction n̂ (unit vector from the center toward the camera).
 * three.js keeps the points p where  normal·p + constant ≥ 0  for every plane, so:
 *   half:  −n̂·p ≥ 0           keeps the far half (the near half is cut away)
 *   slab:  −n̂·p + h ≥ 0  and  n̂·p + h ≥ 0   keeps a slice of half-width h around the cut
 *
 * @param {CutPlanes} planes @param {THREE.Vector3} toCamera
 * @param {number} h  Slab half-width [scene units]
 */
function aimCut(planes, toCamera, h) {
  const n = toCamera.clone().normalize();
  planes.half[0].set(n.clone().negate(), 0);
  planes.slab[0].set(n.clone().negate(), h);
  planes.slab[1].set(n, h);
}

/** Keeps the cut planes facing the camera, every rendered frame. @param {{ planes: CutPlanes, slabHalfWidth: number }} props */
function CutUpdater({ planes, slabHalfWidth }) {
  useFrame(({ camera }) => aimCut(planes, camera.position, slabHalfWidth));
  return null;
}

/**
 * Move the camera, at its current distance, to look along the axis n̂ = r̂ × ẑ (r̂: where the
 * blow comes from). Then the cut plane contains both the blow line and the vertical axis, e.g. a
 * blow from the left (r̂ = +y) is seen from the front (n̂ = +x) and cut along the y-z plane.
 * A blow from straight above or below (r̂ ∥ ẑ) is seen from the front.
 *
 * @param {THREE.Camera} camera
 * @param {{ update(): void, target: THREE.Vector3 } | null} controls
 * @param {number[]} rHat
 */
function alignCamera(camera, controls, rHat) {
  const n = new THREE.Vector3(...rHat).cross(new THREE.Vector3(0, 0, 1));
  if (n.lengthSq() < 1e-12) n.set(1, 0, 0);
  camera.position.copy(n.normalize().multiplyScalar(camera.position.length()));
  controls?.target.set(0, 0, 0);
  controls?.update();
}

/** Aligns the camera with the blow whenever `request` changes (and is not 0). @param {{ request: number, rHat: number[] }} props */
function CameraAligner({ request, rHat }) {
  const camera = useThree((s) => s.camera);
  const controls = /** @type {any} */ (useThree((s) => s.controls));
  const invalidate = useThree((s) => s.invalidate);
  const rHatRef = useRef(rHat);
  useEffect(() => {
    rHatRef.current = rHat;
  }, [rHat]);
  useEffect(() => {
    if (!request) return;
    alignCamera(camera, controls, rHatRef.current);
    invalidate();
  }, [request, camera, controls, invalidate]);
  return null;
}

/**
 * Interactive 3D view: orbit with mouse/touch, Blender-style axis gizmo (click an axis to view
 * along it). Shows the skull outline, the simulated brain in the selected display and the
 * incoming blow.
 *
 * @param {object} props
 * @param {'strain' | 'displacement'} props.display
 * @param {Record<string, number | string>} props.values  Display-unit parameter values.
 * @param {{ topology: import('../../simulations/springNetwork/engine.js').Topology, frame: import('../../simulations/springNetwork/engine.js').Frame | null, maxima: { displacement: number, strain: number } } | null} props.physics
 *   Simulated mesh to draw.
 * @param {boolean} props.cut  Cut away the half of the brain facing the camera.
 * @param {number} props.alignRequest  Changes (from 0) each time the camera should align with the blow.
 * @param {boolean} props.showSkull  Draw the skull outline (hidden when the fist hits the brain directly).
 * @param {string} props.label  Accessible description.
 */
export default function Scene3D({ display, values, physics, cut, alignRequest, showSkull, label }) {
  const colors = useThemeColors();
  const layers = Number(values.layers);
  const [impactPolar, impactAzimuth, offset, offsetDirection] = [
    'impactPolar',
    'impactAzimuth',
    'offset',
    'offsetDirection',
  ].map((id) => Number(values[id]));

  const blow = useMemo(() => {
    const theta = impactPolar * DEG;
    const phi = impactAzimuth * DEG;
    const g = blowGeometry({
      theta,
      phi,
      offset: (offset * 0.01) / BRAIN_RADIUS, // cm → m → scene units
      offsetDirection: offsetDirection * DEG,
      radius: 1,
    });
    const basis = sphericalBasis(theta, phi);
    // The blow arrow starts outside the head and ends at the hit point (or passes by on a miss).
    const start = g.hitPoint
      ? g.hitPoint.map((v, i) => v + basis.rHat[i] * 1.6)
      : g.offsetVector.map((v, i) => v + basis.rHat[i] * 2);
    return { ...g, basis, start };
  }, [impactPolar, impactAzimuth, offset, offsetDirection]);

  const { direction, hitPoint, basis, start: blowStart } = blow;

  // Cut planes (updated in place by CutUpdater); the slab is one layer thick.
  const planes = useMemo(
    () =>
      /** @type {CutPlanes} */ ({
        half: [new THREE.Plane()],
        slab: [new THREE.Plane(), new THREE.Plane()],
      }),
    [],
  );
  const slabHalfWidth = 0.5 / Math.max(1, layers);

  return (
    <div role="img" aria-label={label} className="absolute inset-0">
      <Canvas
        flat // no tone mapping: keeps heatmap colors (and their tested contrast) intact
        frameloop="demand"
        dpr={[1, 2]}
        gl={{ alpha: true, antialias: true }}
        onCreated={({ gl }) => {
          gl.localClippingEnabled = true; // lets materials use clippingPlanes (the cut view)
        }}
        camera={{ position: [2.7, 2.0, 1.4], fov: 40, near: 0.1, far: 100 }}
      >
        {/* Lighting never brightens a color above its true value (max 0.8π + 0.2π = π). */}
        <ambientLight intensity={0.8 * Math.PI} />
        <directionalLight position={[3, 2, 4]} intensity={0.2 * Math.PI} />

        <CutUpdater planes={planes} slabHalfWidth={slabHalfWidth} />
        <CameraAligner request={alignRequest} rHat={basis.rHat} />

        {physics && (
          <NetworkView
            topology={physics.topology}
            frame={physics.frame}
            display={display}
            maxima={physics.maxima}
            neutralColor={colors.surface2}
            cut={cut ? planes : null}
          />
        )}

        {showSkull && (
          <Suspense fallback={null}>
            <SkullModel color={colors.fg} clippingPlanes={cut ? planes.half : []} />
          </Suspense>
        )}

        {/* Incoming blow */}
        <Arrow
          origin={blowStart}
          dir={direction}
          length={hitPoint ? 1.55 : 4}
          color={colors.fg}
          radius={0.03}
          head={0.2}
        />
        {hitPoint && (
          <mesh position={/** @type {[number, number, number]} */ (hitPoint)}>
            <sphereGeometry args={[0.045, 16, 12]} />
            <meshBasicMaterial color={colors.fg} />
          </mesh>
        )}

        <OrbitControls
          makeDefault
          enablePan={false}
          enableDamping={false}
          minDistance={2.2}
          maxDistance={9}
        />
        <GizmoHelper alignment="top-right" margin={[64, 64]}>
          {/* Conventional axis colors x/y/z ≈ red/green/blue, taken from the tested heat palette. */}
          <GizmoViewport
            axisColors={[HEAT_STOPS[4], HEAT_STOPS[2], HEAT_STOPS[0]]}
            labelColor="#ffffff"
            axisHeadScale={0.9}
          />
        </GizmoHelper>
      </Canvas>
    </div>
  );
}
