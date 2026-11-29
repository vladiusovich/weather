import { router } from "expo-router";
import React from "react";
import { Pressable, PressableProps } from "react-native";
import { Settings, CodeSquare } from "@tamagui/lucide-icons";
import { useTheme } from "tamagui";
import UI from "src/shared/components/ui";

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
    <UI.XStack gap="$4">
        <PressableHeaderIcon onPress={() => router.push("/dev")}>
            <CodeSquare size={24} />
        </PressableHeaderIcon>
        <PressableHeaderIcon onPress={() => router.push("/settings")}>
            <Settings size={24} />
        </PressableHeaderIcon>
    </UI.XStack>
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
