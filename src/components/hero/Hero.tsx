import { useEffect, useRef } from "react";
import type { Group } from "three";
import { gsap } from "../../lib/gsapSetup";
import { MaskLoader } from "./MaskLoader";
import { MaskScene } from "./MaskScene";
import { MASK_PALETTE } from "./palette";
import { usePointerDragRotation } from "./usePointerDragRotation";
import { useMaskSwitch } from "./useMaskSwitch";
import "./Hero.css";

const MASK_LABEL: Record<"cyber" | "simple", string> = {
  cyber: "Cyber + Hannya",
  simple: "Simple Mask",
};

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const rotationGroupRef = useRef<Group>(null);

  const { active, glitching, switching, toggle } = useMaskSwitch(rotationGroupRef);
  usePointerDragRotation(canvasWrapRef, rotationGroupRef);

  // one-time "hint" wiggle on the mask so it reads as interactive before
  // anyone touches it, plus the button's own entrance.
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".hero__controls", {
        opacity: 0,
        y: 16,
        duration: 0.7,
        delay: 0.5,
        ease: "power3.out",
      });

      const group = rotationGroupRef.current;
      if (group) {
        gsap.from(group.rotation, {
          y: -0.5,
          duration: 1.6,
          delay: 0.3,
          ease: "elastic.out(1, 0.5)",
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // cross-fade the background accent to match whichever mask is active
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const palette = MASK_PALETTE[active];
    gsap.to(el, {
      "--accent-a": palette.a,
      "--accent-b": palette.b,
      duration: 0.9,
      ease: "power2.inOut",
    });
  }, [active]);

  return (
    <section className="hero" ref={sectionRef}>
      <div className="hero__canvas" ref={canvasWrapRef}>
        <MaskScene active={active} rotationGroupRef={rotationGroupRef} glitching={glitching} />
        <MaskLoader />
      </div>

      <div className="hero__glow" aria-hidden="true" />

      <div className="hero__overlay">
        <div className="hero__controls">
          <button
            type="button"
            className="hero__switch"
            onClick={toggle}
            disabled={switching}
            aria-live="polite"
          >
            <span className="hero__switch-icon" aria-hidden="true">
              ⟲
            </span>
            <span className="hero__switch-label">{MASK_LABEL[active]}</span>
          </button>
          <span className="hero__hint">click &amp; hold the mask to turn it</span>
        </div>
      </div>
    </section>
  );
}
