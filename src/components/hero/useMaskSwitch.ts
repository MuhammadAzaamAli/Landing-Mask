import { useCallback, useState } from "react";
import gsap from "gsap";
import type { Group } from "three";
import type { MaskId } from "./MaskModel";

interface UseMaskSwitch {
  active: MaskId;
  glitching: boolean;
  switching: boolean;
  toggle: () => void;
}

/**
 * Orchestrates the "swap mask" glitch transition: punch the model down,
 * flip the active mesh while the glitch effect is at its wildest (hiding
 * the pop), then spring back with an elastic overshoot.
 */
export function useMaskSwitch(
  rotationGroupRef: React.RefObject<Group | null>,
  initial: MaskId = "cyber",
): UseMaskSwitch {
  const [active, setActive] = useState<MaskId>(initial);
  const [glitching, setGlitching] = useState(false);
  const [switching, setSwitching] = useState(false);

  const toggle = useCallback(() => {
    if (switching) return;
    setSwitching(true);
    setGlitching(true);

    const group = rotationGroupRef.current;
    const tl = gsap.timeline({
      onComplete: () => {
        setGlitching(false);
        setSwitching(false);
      },
    });

    if (group) {
      tl.to(group.scale, { x: 0.88, y: 0.88, z: 0.88, duration: 0.14, ease: "power2.in" })
        .call(() => setActive((m) => (m === "cyber" ? "simple" : "cyber")))
        .to(group.scale, { x: 1, y: 1, z: 1, duration: 0.55, ease: "elastic.out(1, 0.55)" }, "-=0.02")
        .to({}, { duration: 0.15 });
    } else {
      tl.call(() => setActive((m) => (m === "cyber" ? "simple" : "cyber"))).to({}, { duration: 0.4 });
    }
  }, [rotationGroupRef, switching]);

  return { active, glitching, switching, toggle };
}
