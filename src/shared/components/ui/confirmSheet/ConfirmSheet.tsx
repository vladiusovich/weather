import React from "react";
import { useTranslation } from "react-i18next";
import SheetView from "../sheet/SheetView";
import YStack from "../stack/YStack";
import XStack from "../stack/XStack";
import Typo from "../typo/Typo";
import Button from "../button/Button";

export interface ConfirmSheetProps {
    open: boolean;
    title: string;
    description?: string;
    /** Defaults to "OK" */
    confirmText?: string;
    /** Defaults to "Cancel" */
    cancelText?: string;
    /** Red confirm button, for actions that lose data */
    destructive?: boolean;
    onConfirm: () => void;
    onClose: () => void;
}

/** Bottom-sheet replacement for a native confirm alert */
const ConfirmSheet: React.FC<ConfirmSheetProps> = ({
    open,
    title,
    description,
    confirmText,
    cancelText,
    destructive = false,
    onConfirm,
    onClose,
}) => {
    const { t } = useTranslation();

    const confirm = () => {
        onConfirm();
        onClose();
    };

    return (
        <SheetView open={open} onClose={onClose} snapPointsMode="fit">
            <YStack gap="$3">
                <YStack gap="$1">
                    <Typo.H6>{title}</Typo.H6>
                    {description && (
                        <Typo.Text color="$color10">{description}</Typo.Text>
                    )}
                </YStack>

                <XStack gap="$2">
                    <Button flex={1} size="$5" onPress={onClose}>
                        {cancelText ?? t("common.actions.cancel")}
                    </Button>
                    <Button
                        flex={1}
                        size="$5"
                        {...(destructive
                            ? { bg: "$red9", color: "white", pressStyle: { bg: "$red10" } }
                            : {})}
                        onPress={confirm}
                    >
                        {confirmText ?? t("common.actions.ok")}
                    </Button>
                </XStack>
            </YStack>
        </SheetView>
    );
};

export default ConfirmSheet;
