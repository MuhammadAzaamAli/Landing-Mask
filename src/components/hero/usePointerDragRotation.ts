import { useEffect, useRef } from "react";
import gsap from "gsap";
import type { Object3D } from "three";

interface Options {
  /** radians of rotation per pixel of horizontal drag */
  sensitivity?: number;
  /** multiplier applied to release velocity for the momentum throw */
  throwStrength?: number;
}

/**
 * Click-and-hold on `containerRef`, then drag horizontally to spin
 * `targetRef.current` around Y. Releasing while still moving throws the
 * rotation onward with eased-out momentum, like flicking a turntable.
 */
export function usePointerDragRotation(
  containerRef: React.RefObject<HTMLElement | null>,
  targetRef: React.RefObject<Object3D | null>,
  { sensitivity = 0.012, throwStrength = 0.14 }: Options = {},
) {
  const isDraggingRef = useRef(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let dragging = false;
    let pointerId: number | null = null;
    let lastX = 0;
    let lastT = 0;
    let velocity = 0; // radians/ms, smoothed

    const setDragging = (v: boolean) => {
      dragging = v;
      isDraggingRef.current = v;
      el.classList.toggle("is-dragging", v);
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = targetRef.current;
      if (!target) return;
      setDragging(true);
      pointerId = e.pointerId;
      lastX = e.clientX;
      lastT = performance.now();
      velocity = 0;
      el.setPointerCapture(pointerId);
      gsap.killTweensOf(target.rotation);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragging || e.pointerId !== pointerId) return;
      const target = targetRef.current;
      if (!target) return;

      const now = performance.now();
      const dx = e.clientX - lastX;
      const dt = Math.max(now - lastT, 1);

      target.rotation.y += dx * sensitivity;

      const instVelocity = (dx * sensitivity) / dt;
      velocity = velocity * 0.7 + instVelocity * 0.3; // light smoothing

      lastX = e.clientX;
      lastT = now;
    };

    const endDrag = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      setDragging(false);
      pointerId = null;

      const target = targetRef.current;
      if (!target) return;

      // momentum: keep spinning briefly in the direction of the flick, easing out
      const throwAmount = velocity * 1000 * throwStrength;
      if (Math.abs(throwAmount) > 0.001) {
        gsap.to(target.rotation, {
          y: target.rotation.y + throwAmount,
          duration: 1.1,
          ease: "power3.out",
        });
      }
    };

    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerup", endDrag);
    el.addEventListener("pointercancel", endDrag);

    return () => {
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerup", endDrag);
      el.removeEventListener("pointercancel", endDrag);
    };
  }, [containerRef, targetRef, sensitivity, throwStrength]);

  return isDraggingRef;
}
