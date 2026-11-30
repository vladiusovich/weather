import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pencil, Trash2 } from "@tamagui/lucide-icons-2";
import UI from "src/shared/components/ui";
import Format from "src/shared/components/format";
import { DiaryHistoryItem } from "@appTypes/diary/DiaryHistoryItem";

type Step = "menu" | "confirmDelete";

interface NoteActionsSheetProps {
    /** Note the sheet acts on; null keeps the sheet closed */
    note: DiaryHistoryItem | null;
    onClose: () => void;
    onEdit: (note: DiaryHistoryItem) => void;
    onDelete: (note: DiaryHistoryItem) => void;
}

/**
 * Long-press menu for a diary note. Delete is confirmed in the same sheet (second step)
 * instead of stacking a dialog on top of it.
 */
const NoteActionsSheet: React.FC<NoteActionsSheetProps> = ({
    note,
    onClose,
    onEdit,
    onDelete,
}) => {
    const { t } = useTranslation();
    const [step, setStep] = useState<Step>("menu");
    const [prevNote, setPrevNote] = useState(note);

    // every opening starts from the menu (state reset during render, not in an effect)
    if (note !== prevNote) {
        setPrevNote(note);
        if (note) setStep("menu");
    }

    const run = (action: (n: DiaryHistoryItem) => void) => () => {
        if (!note) return;
        onClose();
        action(note);
    };

    return (
        <UI.SheetView
            open={note !== null}
            onClose={onClose}
            snapPointsMode="fit"
        >
            {note && step === "menu" && (
                <UI.YStack gap="$3">
                    <UI.YStack gap="$1">
                        <UI.Typo.H6>{t("screens.diary.menu.title")}</UI.Typo.H6>
                        <Format.Date color="$color10" fontSize="$3" value={note.date} variant="datetime" />
                    </UI.YStack>

                    <UI.YStack gap="$2">
                        <UI.Button size="$5" icon={Pencil} justify="flex-start" onPress={run(onEdit)}>
                            {t("common.actions.edit")}
                        </UI.Button>
                        <UI.Button
                            size="$5"
                            icon={Trash2}
                            justify="flex-start"
                            color="$red10"
                            onPress={() => setStep("confirmDelete")}
                        >
                            {t("common.actions.delete")}
                        </UI.Button>
                    </UI.YStack>
                </UI.YStack>
            )}

            {note && step === "confirmDelete" && (
                <UI.YStack gap="$3">
                    <UI.YStack gap="$1">
                        <UI.Typo.H6>{t("screens.diary.delete.title")}</UI.Typo.H6>
                        <UI.Typo.Text color="$color10">
                            {t("screens.diary.delete.description")}
                        </UI.Typo.Text>
                    </UI.YStack>

                    <UI.XStack gap="$2">
                        <UI.Button flex={1} size="$5" onPress={onClose}>
                            {t("common.actions.cancel")}
                        </UI.Button>
                        <UI.Button
                            flex={1}
                            size="$5"
                            bg="$red9"
                            color="white"
                            pressStyle={{ bg: "$red10" }}
                            onPress={run(onDelete)}
                        >
                            {t("common.actions.delete")}
                        </UI.Button>
                    </UI.XStack>
                </UI.YStack>
            )}
        </UI.SheetView>
    );
};

export default NoteActionsSheet;
