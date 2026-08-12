import { useGLTF } from "@react-three/drei";
import { forwardRef, useImperativeHandle, useRef } from "react";
import type { Group } from "three";

export type MaskId = "cyber" | "simple";

export const MASK_MODEL_URLS: Record<MaskId, string> = {
  cyber: "/models/cyber-hannya.glb",
  simple: "/models/simple-mask.glb",
};

const DRACO_DECODER_PATH = "/draco/";

useGLTF.preload(MASK_MODEL_URLS.cyber, DRACO_DECODER_PATH);
useGLTF.preload(MASK_MODEL_URLS.simple, DRACO_DECODER_PATH);

interface MaskModelProps {
  active: MaskId;
}

// The source .blend files were authored with different "front"/"up"
// conventions relative to their own scene cameras. This corrects each mesh
// so it faces +Z, right-side up, at rotation.y === 0.
const FACE_FORWARD_OFFSET: Record<MaskId, [number, number, number]> = {
  cyber: [Math.PI, -Math.PI / 2, 0],
  simple: [0, 0, 0],
};

/**
 * Both mask meshes are always mounted, only `visible` toggles. That keeps
 * the swap instant (no re-parse / re-upload to the GPU) so it can happen
 * mid-glitch without a load hitch.
 */
export const MaskModel = forwardRef<Group, MaskModelProps>(function MaskModel(
  { active },
  ref,
) {
  const cyber = useGLTF(MASK_MODEL_URLS.cyber, DRACO_DECODER_PATH);
  const simple = useGLTF(MASK_MODEL_URLS.simple, DRACO_DECODER_PATH);
  const groupRef = useRef<Group>(null);

  useImperativeHandle(ref, () => groupRef.current as Group, []);

  return (
    <group ref={groupRef}>
      <primitive object={cyber.scene} visible={active === "cyber"} rotation={FACE_FORWARD_OFFSET.cyber} />
      <primitive object={simple.scene} visible={active === "simple"} rotation={FACE_FORWARD_OFFSET.simple} />
    </group>
  );
});
