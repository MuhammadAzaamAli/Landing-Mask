# Masked Identity — interactive mask hero

A React 19 + react-three-fiber landing hero with two swappable 3D masks:
hover the canvas and scroll to rotate the active mask horizontally, or hit
the switch button for a glitch-transition swap between them. GSAP drives
the entrance animation and the scroll-reveal section below the fold.

## Run it

```bash
npm install
npm run dev
```

## Stack

- **React 19 + Vite + TypeScript**
- **three / @react-three/fiber / @react-three/drei** — the 3D scene
- **@react-three/postprocessing** (`Glitch`, `Bloom`, `Vignette`) — the swap transition and look
- **gsap** (+ ScrollTrigger) — hero entrance, wheel-driven rotation tweening, scroll reveals

## How the interactions work

- [`src/components/hero/useLockedWheelRotation.ts`](src/components/hero/useLockedWheelRotation.ts) —
  a non-passive `wheel` listener on the canvas wrapper. It calls
  `preventDefault()` so the page never scrolls while the pointer is over the
  mask, and tweens the model's `rotation.y` with GSAP instead.
- [`src/components/hero/useMaskSwitch.ts`](src/components/hero/useMaskSwitch.ts) —
  orchestrates the switch button: punches the model down, flips the active
  mesh at the peak of a `GlitchMode.CONSTANT_WILD` burst (hiding the pop),
  then springs back with an elastic overshoot.
- [`src/components/hero/MaskModel.tsx`](src/components/hero/MaskModel.tsx) —
  both `.glb` masks stay mounted at all times; only `visible` toggles, so the
  swap never re-parses or re-uploads geometry.

## Assets

`public/models/cyber-hannya.glb` and `public/models/simple-mask.glb` are
Draco-compressed, decimated (~60k tris), and pre-centered/normalized exports
generated from the original `mask1.blend` / `simple.blend` files via
[`scripts/export_mask_glb.py`](scripts/export_mask_glb.py), run headless
through Blender:

```bash
blender -b mask1.blend --python scripts/export_mask_glb.py -- public/models/cyber-hannya.glb 2.2 60000
```

Args after `--` are: output path, target max-dimension (world units), target
triangle count (0 to skip decimation). Re-run this any time the source
`.blend` files change. The Draco decoder is self-hosted at `public/draco/`
(copied from `three/examples/jsm/libs/draco/gltf/`) rather than fetched from
Google's CDN, and the studio lighting in `MaskScene.tsx` is a synthetic
`Lightformer` rig rather than an HDRI preset — both avoid a network
round-trip blocking first paint.

---

<details>
<summary>Original Vite template notes</summary>

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

### Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.

</details>
