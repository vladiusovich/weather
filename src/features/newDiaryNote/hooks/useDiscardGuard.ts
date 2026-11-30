import { useRef, useState } from "react";
import { usePreventRemove } from "expo-router";

/**
 * Stops leaving the screen (header back, Android back, swipe) while `shouldBlock` is true
 * and lets the caller ask the user first.
 */
const useDiscardGuard = (shouldBlock: boolean) => {
    const [open, setOpen] = useState(false);
    // set right before repeating the blocked action, so prevention stays off while leaving
    const [leaving, setLeaving] = useState(false);
    const repeatBlocked = useRef<(() => void) | null>(null);

    usePreventRemove(shouldBlock && !leaving, ({ repeat }) => {
        repeatBlocked.current = repeat;
        setOpen(true);
    });

    const discard = () => {
        const repeat = repeatBlocked.current;
        repeatBlocked.current = null;
        setOpen(false);
        if (repeat) {
            setLeaving(true);
            repeat();
        }
    };

    const stay = () => {
        repeatBlocked.current = null;
        setOpen(false);
    };

    return { open, discard, stay };
};

export default useDiscardGuard;
