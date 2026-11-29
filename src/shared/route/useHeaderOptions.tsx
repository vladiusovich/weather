import { router } from "expo-router";
import React from "react";
import { Pressable, PressableProps } from "react-native";
import { Settings } from "@tamagui/lucide-icons";
import { useTheme } from "tamagui";

const PressableHeaderIcon: React.FC<PressableProps> = ({ children, ...props }) => {
    return (
        <Pressable
            hitSlop={8}
            {...props}
        >
            {children}
        </Pressable>
    );
};

const HeaderRight = () => (
    <PressableHeaderIcon onPress={() => router.push("/settings")}>
        <Settings size={24} />
    </PressableHeaderIcon>
);

// Shared header look for both the root Stack and the Tabs navigator
const useHeaderOptions = () => {
    const theme = useTheme();

    return {
        headerRight: HeaderRight,
        headerStyle: {
            backgroundColor: theme.background.val,
        },
        headerTintColor: theme.color.val,
        headerShadowVisible: false,
    };
};

export default useHeaderOptions;
