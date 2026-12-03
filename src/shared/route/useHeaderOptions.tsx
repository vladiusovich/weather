import { router } from "expo-router";
import React from "react";
import { Pressable, PressableProps } from "react-native";
import { Settings } from "@tamagui/lucide-icons-2";
import { useTheme } from "tamagui";

export const PressableHeaderIcon: React.FC<PressableProps> = ({ children, ...props }) => {
    return (
        <Pressable
            hitSlop={8}
            {...props}
        >
            {children}
        </Pressable>
    );
};

// Settings entry point: shown only on the main (tab) screens
export const SettingsHeaderButton = () => (
    <PressableHeaderIcon onPress={() => router.push("/settings")}>
        <Settings size="$1.5" />
    </PressableHeaderIcon>
);

// Shared header look for both the root Stack and the Tabs navigator
const useHeaderOptions = () => {
    const theme = useTheme();

    return {
        headerStyle: {
            backgroundColor: theme.background?.val,
        },
        headerTintColor: theme.color?.val,
        headerShadowVisible: false,
    };
};

export default useHeaderOptions;
