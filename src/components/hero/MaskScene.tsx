import { Canvas } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Float,
  Lightformer,
  PerspectiveCamera,
} from "@react-three/drei";
import { EffectComposer, Bloom, Glitch, Vignette } from "@react-three/postprocessing";
import { GlitchMode } from "postprocessing";
import { Suspense, useEffect, useMemo, useRef } from "react";
import { Vector2 } from "three";
import type { Group, PointLight } from "three";
import { gsap } from "../../lib/gsapSetup";
import { MaskModel, type MaskId } from "./MaskModel";
import { MASK_PALETTE } from "./palette";

interface MaskSceneProps {
  active: MaskId;
  rotationGroupRef: React.RefObject<Group | null>;
  glitching: boolean;
}

export function MaskScene({ active, rotationGroupRef, glitching }: MaskSceneProps) {
  const burstStrength = useMemo(() => new Vector2(0.35, 1), []);
  const burstDelay = useMemo(() => new Vector2(0, 0.05), []);
  const burstDuration = useMemo(() => new Vector2(0.1, 0.3), []);
  const aberration = useMemo(() => new Vector2(0.006, 0.02), []);

  const lightARef = useRef<PointLight>(null);
  const lightBRef = useRef<PointLight>(null);

  // tint the two accent point lights to match whichever mask is active
  useEffect(() => {
    const palette = MASK_PALETTE[active];
    if (lightARef.current) {
      gsap.to(lightARef.current.color, {
        ...hexToRgbTarget(palette.lightA),
        duration: 0.9,
        ease: "power2.inOut",
      });
    }
    if (lightBRef.current) {
      gsap.to(lightBRef.current.color, {
        ...hexToRgbTarget(palette.lightB),
        duration: 0.9,
        ease: "power2.inOut",
      });
    }
  }, [active]);

  return (
    <Canvas
      dpr={[1, 2]}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      style={{ position: "absolute", inset: 0 }}
    >
      <PerspectiveCamera makeDefault position={[0, -0.15, 6]} fov={28} />

      <color attach="background" args={["#07060a"]} />
      <fog attach="fog" args={["#07060a", 6, 12]} />

      <ambientLight intensity={0.35} />
      <directionalLight position={[2.5, 3, 2]} intensity={1.4} color="#ffffff" />
      <pointLight ref={lightARef} position={[-2.4, 0.6, -1.5]} intensity={12} color={MASK_PALETTE.cyber.lightA} />
      <pointLight ref={lightBRef} position={[2.2, -0.8, -1.8]} intensity={10} color={MASK_PALETTE.cyber.lightB} />

      <Suspense fallback={null}>
        {/* Synthetic studio rig — no HDRI fetch, renders instantly with no network round-trip. */}
        <Environment environmentIntensity={0.5} resolution={128}>
          <Lightformer form="rect" intensity={2.2} color="#ffffff" position={[0, 3, 2]} scale={[4, 2, 1]} />
          <Lightformer form="rect" intensity={3} color="#ff2d4d" position={[-3, 0.5, 1]} scale={[2.5, 3, 1]} rotation-y={Math.PI / 3} />
          <Lightformer form="rect" intensity={3} color="#7c3aed" position={[3, -0.5, 1]} scale={[2.5, 3, 1]} rotation-y={-Math.PI / 3} />
          <Lightformer form="ring" intensity={1.2} color="#ffffff" position={[0, -2, -3]} scale={3} />
        </Environment>
        <Float rotationIntensity={0} floatIntensity={0.6} floatingRange={[-0.06, 0.06]} speed={1.4}>
          <MaskModel ref={rotationGroupRef} active={active} />
        </Float>
        <ContactShadows
          position={[0, -1.3, 0]}
          opacity={0.55}
          scale={6}
          blur={2.4}
          far={2}
          color="#000000"
        />
      </Suspense>

      <EffectComposer multisampling={0}>
        <Bloom intensity={0.55} luminanceThreshold={0.35} luminanceSmoothing={0.2} mipmapBlur />
        {/* Only ever active during a mask switch — see useMaskSwitch. No idle/ambient glitch. */}
        <Glitch
          active={glitching}
          mode={GlitchMode.CONSTANT_WILD}
          strength={burstStrength}
          delay={burstDelay}
          duration={burstDuration}
          chromaticAberrationOffset={aberration}
        />
        <Vignette eskil={false} offset={0.25} darkness={0.65} />
      </EffectComposer>
    </Canvas>
  );
}

function hexToRgbTarget(hex: string) {
  const n = parseInt(hex.replace("#", ""), 16);
  return {
    r: ((n >> 16) & 255) / 255,
    g: ((n >> 8) & 255) / 255,
    b: (n & 255) / 255,
  };
}
