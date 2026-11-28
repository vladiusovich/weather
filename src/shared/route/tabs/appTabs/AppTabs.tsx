import React, { useContext } from "react";
import { LayoutChangeEvent } from "react-native";
import { BottomTabBarHeightCallbackContext, BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { useTheme, XStack } from "tamagui";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import TabButton from "./TabButton";

/**
 * Floating custom tab bar. It is positioned absolutely on top of tab screens
 * (and above the system navigation bar: `insets.bottom + 5`), so it does not take layout space.
 *
 * Because of that, it MUST report its height to react-navigation: screens read it through
 * `BottomTabBarHeightContext` (see `useScreenBottomInset` / `ScreenWrapper`) to keep their content
 * above the bar. Keep the bottom offset included in the reported height if you change it.
 *
 * See docs/safe-area.md.
 */
export const AppTabs: React.FC<BottomTabBarProps> = ({
    state,
    descriptors,
    navigation,
}) => {
    const theme = useTheme();
    const insets = useSafeAreaInsets();
    const bottomOffset = insets.bottom + 5;
    // Custom tab bars must report their height themselves (the default BottomTabBar does it internally).
    // Screens read it via BottomTabBarHeightContext / useBottomTabBarHeight().
    const onHeightChange = useContext(BottomTabBarHeightCallbackContext);

    const handleLayout = (e: LayoutChangeEvent) => {
        // full space the floating bar occupies from the bottom edge of the screen
        onHeightChange?.(e.nativeEvent.layout.height + bottomOffset);
    };

    return (
        <XStack
            position="fixed"
            b={bottomOffset}
            onLayout={handleLayout}
            background={"transparent"}
            bg={"transparent"}
            borderColor={"transparent"}
            borderTopWidth={0}
            paddingInline={25}
            // opacity={0.8}
        >
            <XStack
                position="fixed"
                justify={"center"}
                bg={theme.background02}
                borderWidth={1}
                borderColor={theme.borderColor}
                rounded={999}
                width={"100%"}
                paddingBlock={25}
            >
                {state.routes.map((route, index) => {
                    const { options } = descriptors[route.key];
                    const isFocused = state.index === index;

                    const onPress = () => {
                        const event = navigation.emit({
                            type: "tabPress",
                            target: route.key,
                            canPreventDefault: true,
                        });

                        if (!isFocused && !event.defaultPrevented) {
                            navigation.navigate(route.name);
                        }
                    };

                    const onLongPress = () => {
                        navigation.emit({
                            type: "tabLongPress",
                            target: route.key,
                        });
                    };

                    return (
                        <TabButton
                            key={route.key}
                            route={route}
                            isFocused={isFocused}
                            options={options}
                            onPress={onPress}
                            onLongPress={onLongPress}
                        />
                    );
                })}
            </XStack>
        </XStack>
    );
};

export default AppTabs;
