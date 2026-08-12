import type { MaskId } from "./MaskModel";

// Cyber+Hannya → classic cyberpunk neon duo (electric cyan + hot magenta).
// Simple Mask → traditional Hannya palette: deep "oni" red (rage) + gold
// (the color Noh tradition uses for divine/supernatural power).
export interface MaskPalette {
  a: string;
  b: string;
  /** dim, desaturated version of `a`, used to tint scene lighting */
  lightA: string;
  lightB: string;
}

export const MASK_PALETTE: Record<MaskId, MaskPalette> = {
  cyber: {
    a: "#00e5ff",
    b: "#ff2dab",
    lightA: "#00b8d9",
    lightB: "#c026d3",
  },
  simple: {
    a: "#c9192f",
    b: "#d4af37",
    lightA: "#b3122d",
    lightB: "#a3831f",
  },
};
