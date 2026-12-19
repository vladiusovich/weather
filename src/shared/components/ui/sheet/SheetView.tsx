import React, { ReactNode } from "react";
import type { SheetProps as NativeSheetProps } from "@tamagui/sheet";
import { Sheet } from "@tamagui/sheet";
import useBackHandler from "@hooks/useBackHandler";
// import AppStoreProvider from '@store/provider/AppStoreProvider';
import Form from "@shared/form/index";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useWindowDimensions } from "react-native";
import { getTokenValue } from "tamagui";
import { FormStore } from "@shared/form/formStore/FormStore";

export type SheetProps<T extends Record<string, any>> = {
    /** Content to render inside the main sheet */
    children?: React.ReactNode;
    /**
     * Snap points for the main sheet.
     * Default is percentage-based snap points.
    */
    snapPoints?: (number | string)[];
    onClose?: () => void;
    /**
     * For Android you need to manually re-propagate any context when using modal.
     * This is because React Native doesn't support portals yet
    */
    useContexProvider?: boolean
    formStore?: FormStore<T>,
} & Omit<NativeSheetProps, "snapPoints" | "onOpenChange" | "modal">;

const SheetView = <T extends Record<string, any>>({
    children,
    snapPoints,
    open = false,
    onClose,
    useContexProvider = true,
    formStore,
    ...sheetRest
}: SheetProps<T>) => {
    const onOpenChange = (state: boolean) => {
        if (state === false) {
            onClose?.();
        }
    };

    useBackHandler(open, onClose);

    const wrapWithProviders = (child?: ReactNode): ReactNode => {
        let wrapped = child;

        if (formStore) {
            wrapped = <Form.Provider form={formStore}>{wrapped}</Form.Provider>;
        }

        // TODO: remove?
        // if (useContexProvider) {
        //     wrapped = <AppStoreProvider>{wrapped}</AppStoreProvider>;
        // }

        return wrapped;
    };

    const { left, right, bottom } = useSafeAreaInsets();
    const { width } = useWindowDimensions();
    const mx = Math.max(5, left, right);
    // const my = Math.max(5, left, right);
    const frameWidth = Math.max(mx, width - mx * 2);

    return (
        <Sheet
            modal
            open={open}
            onOpenChange={onOpenChange}
            // "fit" sizes the sheet to its content and rejects snap points, so the default applies only to percent mode
            snapPoints={sheetRest.snapPointsMode === "fit" ? undefined : (snapPoints ?? [30])}
            transition='100ms'
            {...sheetRest}
        >
            <Sheet.Overlay
                transition='100ms'
                bg="shadow2"
                opacity="1 enter:0 exit:0"
            />

            <Sheet.Handle
                height={10}
                mx="35%"
                mb="2"
                rounded={100}
                bg="background"
                z={10}
                opacity={open ? 1 : 0}
            />

            <Sheet.Container
                p="5"
                // Android edge-to-edge: the sheet is drawn under the system navigation bar,
                // so reserve its inset to keep content (e.g. "Apply" button) visible.
                // Sheets render in a portal above the tab bar, so only the system inset matters.
                // See docs/safe-area.md.
                pb={bottom + getTokenValue("5", "space")}
                mx={mx}
                width={frameWidth}
            >
                <Sheet.Background bg="bottomSheetBg" borderTopLeftRadius="4" borderTopRightRadius="4" />
                {wrapWithProviders(open && children)}
            </Sheet.Container>
        </Sheet>
    );
};

export default SheetView;