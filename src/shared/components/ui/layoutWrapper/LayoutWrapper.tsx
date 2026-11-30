import React, { useContext } from "react";
import { ScrollView as RNScrollView, StyleProp, ViewStyle } from "react-native";
import { BottomTabBarHeightContext } from "expo-router/js-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ScrollView as TamaguiScrollView, styled, View } from "tamagui";

/**
 * Base screen layout + bottom safe-area handling.
 *
 * Android runs edge-to-edge (Expo SDK 54+), so content is drawn under the system navigation bar,
 * and tab screens are additionally overlapped by the floating custom tab bar (`AppTabs`).
 * Every screen should be wrapped in `ScreenWrapper`: it reserves the right bottom space automatically.
 *
 * See docs/safe-area.md for the full picture and rules for new code.
 */

type BaseWrapperProps = {
    children: React.ReactNode;
};

interface OwnProps<T extends React.ElementType> {
    Component?: T;
    /**
     * Reserve bottom space for the floating tab bar (inside tabs) or the system navigation bar
     * (Android edge-to-edge / iOS home indicator). Defaults to `true`.
     */
    bottomInset?: boolean;
}

export type ScreenWrapperProps<T extends React.ElementType = typeof View> =
    OwnProps<T> & Omit<React.ComponentProps<T>, keyof BaseWrapperProps | "Component"> & BaseWrapperProps;

const baseStyle = {
    flex: 1,
    px: "$4",
    rounded: 35,
} as const;

// Styled components are created once per wrapped component, not on every render
// (re-creating them changes the component type and remounts the whole subtree).
const styledCache = new Map<React.ElementType, React.ElementType>();
const getStyled = (Component: React.ElementType): React.ElementType => {
    let Styled = styledCache.get(Component);
    if (!Styled) {
        Styled = styled(Component as any, baseStyle) as React.ElementType;
        styledCache.set(Component, Styled);
    }
    return Styled;
};

/** Gap between the last piece of content and the floating tab bar. */
const TAB_BAR_CONTENT_GAP = 12;

/**
 * Bottom space a screen must reserve so content is not hidden:
 * - inside bottom tabs: the floating tab bar height (it already includes the system nav bar inset);
 * - elsewhere (stack screens): the system navigation bar inset.
 *
 * Detection relies on `BottomTabBarHeightContext`: it is `undefined` outside a tab navigator,
 * and inside it holds the height reported by `AppTabs` via `onLayout`.
 *
 * Use it directly when content can't go through `ScreenWrapper`, e.g. a nested list:
 * `contentContainerStyle={{ paddingBottom: useScreenBottomInset() }}` + `<ScreenWrapper bottomInset={false}>`.
 *
 * @param enabled pass `false` to get 0 (lets callers forward an optional prop without breaking hook rules)
 */
export const useScreenBottomInset = (enabled = true): number => {
    const insets = useSafeAreaInsets();
    const tabBarHeight = useContext(BottomTabBarHeightContext);

    if (!enabled) return 0;
    if (tabBarHeight !== undefined) return tabBarHeight + TAB_BAR_CONTENT_GAP;
    return insets.bottom;
};

const isScrollComponent =(Component: React.ElementType) =>
    Component === RNScrollView || Component === TamaguiScrollView;

export const ScreenWrapper = <T extends React.ElementType = typeof View>({
    Component,
    children,
    bottomInset,
    ...rest
}: ScreenWrapperProps<T>): React.ReactElement => {
    const WrapperComponent = (Component || View) as React.ElementType;
    // getStyled caches by Component, so the type is stable across renders;
    // the static-components rule can't see through the cache
    const Styled = getStyled(WrapperComponent);
    const paddingBottom = useScreenBottomInset(bottomInset);

    if (isScrollComponent(WrapperComponent)) {
        // Pad the scroll content (not the container) so content can scroll behind
        // the translucent nav bar / floating tab bar, but the last item is still reachable.
        // A caller's contentContainerStyle is merged on top and may override paddingBottom.
        const { contentContainerStyle, ...scrollRest } = rest as {
            contentContainerStyle?: StyleProp<ViewStyle>;
        };

        return (
            // eslint-disable-next-line react-hooks/static-components -- cached in getStyled
            <Styled
                {...scrollRest}
                contentContainerStyle={[{ paddingBottom }, contentContainerStyle]}
            >
                {children}
            </Styled>
        );
    }

    // eslint-disable-next-line react-hooks/static-components -- cached in getStyled
    return <Styled pb={paddingBottom} {...(rest as any)}>{children}</Styled>;
};

export default ScreenWrapper;
