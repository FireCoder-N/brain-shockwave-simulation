import { useEffect, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { BRAIN_RADIUS } from '../../simulations/shared/parameters.js';

/**
 * Skull mesh from Z-Anatomy (CC BY-SA 4.0, based on BodyParts3D); see public/models/README.md.
 * Loaded from public/, so the path needs the site's base URL.
 */
const SKULL_URL = `${import.meta.env.BASE_URL}models/skull.glb`;

/**
 * Placement of the skull file in the scene.
 *
 * The file is in meters, in glTF axes: x' = left, y' = up, z' = front (the face points +z').
 * The scene uses the head frame: X = front, Y = left, Z = up. So
 *   X = z',  Y = x',  Z = y'      (a rotation: no mirroring)
 *
 * The brain sphere sits in the cranial vault. Measured on the mesh (head frame, meters): at the
 * height of the widest part of the vault, the outer skull runs from X = −0.099 to 0.087 (center
 * −0.006), and its top is at Z = 1.705. With about 7 mm of bone, a brain of radius R touching the
 * inner top has its center at Z = 1.705 − 0.007 − R ≈ 1.630.
 */
const GLTF_TO_HEAD = new THREE.Matrix4().set(0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1);
const VAULT_CENTER = new THREE.Vector3(-0.006, 0, 1.705 - 0.007 - BRAIN_RADIUS); // [m], head frame
const TO_SCENE = 1 / BRAIN_RADIUS; // scene units: brain radius = 1

/**
 * The skull as a faint outline around the brain, so the hit position and direction are easy to
 * read. Visual only: the physics uses a rigid sphere.
 *
 * @param {object} props
 * @param {string} props.color
 * @param {THREE.Plane[]} props.clippingPlanes  The cut view's planes ([] = no cut).
 */
export default function SkullModel({ color, clippingPlanes }) {
  const { scene } = useGLTF(SKULL_URL, false); // false: the file is not Draco-compressed

  // One geometry, already moved into scene coordinates:
  //   p_scene = (1/R) · (GLTF_TO_HEAD · p_file − VAULT_CENTER)
  const geometry = useMemo(() => {
    scene.updateMatrixWorld(true);
    /** @type {THREE.Mesh | undefined} */
    let mesh;
    scene.traverse((o) => {
      if (!mesh && /** @type {THREE.Mesh} */ (o).isMesh) mesh = /** @type {THREE.Mesh} */ (o);
    });
    if (!mesh) return null;
    const toScene = new THREE.Matrix4()
      .makeScale(TO_SCENE, TO_SCENE, TO_SCENE)
      .multiply(new THREE.Matrix4().makeTranslation(VAULT_CENTER.clone().negate()))
      .multiply(GLTF_TO_HEAD)
      .multiply(mesh.matrixWorld);
    return mesh.geometry.clone().applyMatrix4(toScene);
  }, [scene]);
  useEffect(() => () => geometry?.dispose(), [geometry]);

  if (!geometry) return null;
  return (
    <mesh geometry={geometry}>
      <meshLambertMaterial
        color={color}
        transparent
        opacity={0.12}
        depthWrite={false}
        clippingPlanes={clippingPlanes}
      />
    </mesh>
  );
}
