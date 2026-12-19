import { createAnimations } from "@tamagui/animations-react-native";

// Only the presets the app uses, copied from @tamagui/config/v4. Keep the names in sync with animations.ts (web).
export const animations = createAnimations({
    "100ms": {
        type: "timing",
        duration: 100,
    },
    quick: {
        type: "spring",
        damping: 25,
        mass: 1,
        stiffness: 550,
    },
    quicker: {
        type: "spring",
        damping: 16,
        mass: 0.6,
        stiffness: 700,
    },
    quickest: {
        damping: 15,
        mass: 0.6,
        stiffness: 400,
    },
});
