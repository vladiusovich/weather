import React, { ComponentRef, RefObject, useContext } from "react";
import { LayoutChangeEvent, StyleSheet, View } from "react-native";
import { BottomTabBarHeightCallbackContext, BottomTabBarProps } from "expo-router/js-tabs";
import { useTheme, useThemeName, XStack } from "tamagui";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";
import TabButton from "./TabButton";

/**
 * Floating custom tab bar. It is positioned absolutely on top of tab screens
 * (and above the system navigation bar: `insets.bottom + 5`), so it does not take layout space.
 *
 * Because of that, it MUST report its height to react-navigation: screens read it through
 * `BottomTabBarHeightContext` (see `useScreenBottomInset` / `ScreenWrapper`) to keep their content
 * above the bar. Keep the bottom offset included in the reported height if you change it.
 *
 * Visuals: blurred translucent background (expo-blur).
 *
 * See docs/safe-area.md.
 */
export type AppTabsProps = BottomTabBarProps & {
    /** The view to blur behind the bar on Android (a BlurTargetView around the focused screen). */
    blurTarget?: RefObject<ComponentRef<typeof View> | null>;
};

const AppTabs: React.FC<AppTabsProps> = ({
    state,
    descriptors,
    emitter,
    navigateToTab,
    blurTarget,
}) => {
    const theme = useTheme();
    const isDark = useThemeName().startsWith("dark");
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
            // "fixed" is web-only: React Native ignores it and the bar takes layout space,
            // shrinking every tab screen by the bar height
            position="absolute"
            b={bottomOffset}
            l={0}
            r={0}
            onLayout={handleLayout}
            bg={"transparent"}
            borderColor={"transparent"}
            borderTopWidth={0}
            paddingInline={25}
        >
            {/* shadow lives on this layer: overflow:hidden below would clip it */}
            <XStack
                w={"100%"}
                rounded={999}
                style={{ boxShadow: isDark ? "0 8px 24px rgba(0,0,0,0.25)" : "0 6px 20px rgba(16,24,40,0.12)" }}
            >
                <XStack
                    flex={1}
                    rounded={999}
                    overflow="hidden"
                    borderWidth={1}
                    borderColor={isDark ? "rgba(255,255,255,0.12)" : theme["border-color"]}
                >
                    <BlurView
                        // it sets both the blur and the opacity of the tint: a higher one hides what is behind the bar
                        intensity={50}
                        // Android: makes up for the lower intensity, so the blur stays as strong as with 70
                        blurReductionFactor={3}
                        // the "dark" tint is the color of the screen: the bar was not visible on it
                        tint={isDark ? "systemUltraThinMaterialDark" : "light"}
                        // real blur on Android: needs a blurTarget (the focused screen, see AppTabsRouter)
                        blurMethod="dimezisBlurView"
                        blurTarget={blurTarget}
                        style={StyleSheet.absoluteFill}
                    />
                    <XStack
                        flex={1}
                        justify={"center"}
                        paddingBlock={14}
                    >
                        {state.routes.map((route, index) => {
                            const { options } = descriptors[route.key];
                            const isFocused = state.index === index;

                            // tabs hidden with `href: null` (expo-router maps it to display: none)
                            if (StyleSheet.flatten(options.tabBarItemStyle)?.display === "none") {
                                return null;
                            }

                            const onPress = () => {
                                const event = emitter.emit({
                                    type: "tabPress",
                                    target: route.key,
                                    canPreventDefault: true,
                                });

                                if (!isFocused && !event.defaultPrevented) {
                                    navigateToTab(route.key);
                                }
                            };

                            const onLongPress = () => {
                                emitter.emit({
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
            </XStack>
        </XStack>
    );
};

export default AppTabs;
