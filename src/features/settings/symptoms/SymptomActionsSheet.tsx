import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Eye, EyeOff, Pencil, Trash2 } from "@tamagui/lucide-icons-2";
import UI from "src/shared/components/ui";
import { SymptomEntity } from "@db/schema";
import { SymptomNameError } from "@utils/symptoms.helper";

type Step = "menu" | "rename" | "confirmDelete";

interface SymptomActionsSheetProps {
    /** Symptom the sheet acts on; null keeps the sheet closed */
    symptom: SymptomEntity | null;
    /** What the user sees as its name (seeded symptoms are translated) */
    label: string;
    /** Number of diary notes that mention it */
    usage: number;
    onClose: () => void;
    /** Returns an error to show under the input, or nothing when the name was saved */
    onRename: (symptom: SymptomEntity, name: string) => Promise<SymptomNameError | undefined>;
    onToggleHidden: (symptom: SymptomEntity) => void;
    onDelete: (symptom: SymptomEntity) => void;
}

/** Menu of one symptom; rename and delete confirmation are steps of the same sheet */
const SymptomActionsSheet: React.FC<SymptomActionsSheetProps> = ({
    symptom,
    label,
    usage,
    onClose,
    onRename,
    onToggleHidden,
    onDelete,
}) => {
    const { t } = useTranslation();
    const [step, setStep] = useState<Step>("menu");
    const [name, setName] = useState("");
    const [error, setError] = useState<SymptomNameError>();
    const [saving, setSaving] = useState(false);
    const [prevSymptom, setPrevSymptom] = useState(symptom);

    // every opening starts from the menu (state reset during render, not in an effect)
    if (symptom !== prevSymptom) {
        setPrevSymptom(symptom);
        if (symptom) {
            setStep("menu");
            setError(undefined);
        }
    }

    const run = (action: (s: SymptomEntity) => void) => () => {
        if (!symptom) return;
        onClose();
        action(symptom);
    };

    const startRename = () => {
        setName(label);
        setError(undefined);
        setStep("rename");
    };

    const saveName = async () => {
        if (!symptom) return;

        setSaving(true);
        try {
            const result = await onRename(symptom, name);
            if (result) {
                setError(result);
                return;
            }
            onClose();
        } finally {
            setSaving(false);
        }
    };

    const canDelete = usage === 0;

    return (
        <UI.SheetView
            open={symptom !== null}
            onClose={onClose}
            snapPointsMode="fit"
        >
            {symptom && step === "menu" && (
                <UI.YStack gap="$3">
                    <UI.YStack gap="$1">
                        <UI.Typo.H6>{label}</UI.Typo.H6>
                        <UI.Typo.Text color="$color10" fontSize="$3">
                            {usage > 0
                                ? t("screens.symptoms.usage", { count: usage })
                                : t("screens.symptoms.unused")}
                        </UI.Typo.Text>
                    </UI.YStack>

                    <UI.YStack gap="$2">
                        <UI.Button size="$5" icon={Pencil} justify="flex-start" onPress={startRename}>
                            {t("screens.symptoms.rename")}
                        </UI.Button>
                        <UI.Button
                            size="$5"
                            icon={symptom.isHidden ? Eye : EyeOff}
                            justify="flex-start"
                            onPress={run(onToggleHidden)}
                        >
                            {symptom.isHidden ? t("screens.symptoms.show") : t("screens.symptoms.hide")}
                        </UI.Button>
                        <UI.Button
                            size="$5"
                            icon={Trash2}
                            justify="flex-start"
                            color="$red10"
                            disabled={!canDelete}
                            opacity={canDelete ? 1 : 0.5}
                            onPress={() => setStep("confirmDelete")}
                        >
                            {t("common.actions.delete")}
                        </UI.Button>
                        {!canDelete && (
                            <UI.Typo.Text color="$color10" fontSize="$2">
                                {t("screens.symptoms.cantDelete")}
                            </UI.Typo.Text>
                        )}
                    </UI.YStack>
                </UI.YStack>
            )}

            {symptom && step === "rename" && (
                <UI.YStack gap="$3">
                    <UI.Typo.H6>{t("screens.symptoms.rename")}</UI.Typo.H6>
                    <UI.YStack gap="$1">
                        <UI.Input
                            value={name}
                            onValueChange={(v) => {
                                setName(v);
                                setError(undefined);
                            }}
                            error={!!error}
                            autoFocus
                            onSubmitEditing={saveName}
                            returnKeyType="done"
                        />
                        {error && (
                            <UI.Typo.Text color="$red10" fontSize="$2">
                                {t(`screens.symptoms.errors.${error}`)}
                            </UI.Typo.Text>
                        )}
                    </UI.YStack>
                    <UI.XStack gap="$2">
                        <UI.Button flex={1} size="$5" onPress={() => setStep("menu")}>
                            {t("common.actions.cancel")}
                        </UI.Button>
                        <UI.Button
                            flex={1}
                            size="$5"
                            loading={saving}
                            disabled={saving}
                            onPress={saveName}
                        >
                            {t("common.actions.save")}
                        </UI.Button>
                    </UI.XStack>
                </UI.YStack>
            )}

            {symptom && step === "confirmDelete" && (
                <UI.YStack gap="$3">
                    <UI.YStack gap="$1">
                        <UI.Typo.H6>{t("screens.symptoms.delete.title", { name: label })}</UI.Typo.H6>
                        <UI.Typo.Text color="$color10">
                            {t("screens.symptoms.delete.description")}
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

export default SymptomActionsSheet;
