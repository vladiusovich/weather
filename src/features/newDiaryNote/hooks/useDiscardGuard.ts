import { useEffect, useRef, useState } from "react";
import { useNavigation } from "expo-router";
import type { NavigationAction } from "expo-router/react-navigation";

/**
 * Stops leaving the screen (header back, Android back, swipe) while `shouldBlock` is true
 * and lets the caller ask the user first.
 */
const useDiscardGuard = (shouldBlock: boolean) => {
    const navigation = useNavigation();
    const [open, setOpen] = useState(false);
    const pendingAction = useRef<NavigationAction | null>(null);
    // set right before re-dispatching the blocked action, so the listener lets it through
    const leaving = useRef(false);

    useEffect(() => {
        const unsubscribe = navigation.addListener("beforeRemove", (e) => {
            if (!shouldBlock || leaving.current) return;

            e.preventDefault();
            pendingAction.current = e.data.action;
            setOpen(true);
        });

        return unsubscribe;
    }, [navigation, shouldBlock]);

    const discard = () => {
        const action = pendingAction.current;
        pendingAction.current = null;
        setOpen(false);
        if (action) {
            leaving.current = true;
            navigation.dispatch(action);
        }
    };

    const stay = () => {
        pendingAction.current = null;
        setOpen(false);
    };

    return { open, discard, stay };
};

export default useDiscardGuard;
