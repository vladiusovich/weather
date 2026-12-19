import { createAnimations } from "@tamagui/animations-css";

const EASE_OUT = "cubic-bezier(0.25, 0.1, 0.25, 1)";

// Web presets, copied from @tamagui/config/v4. Native uses animations.native.ts: keep the names in sync.
export const animations = createAnimations({
    "100ms": "100ms ease-out",
    quick: `150ms ${EASE_OUT}`,
    quicker: `120ms ${EASE_OUT}`,
    quickest: `80ms ${EASE_OUT}`,
});
