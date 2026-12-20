import { observer } from "mobx-react-lite";
import React from "react";
import * as Haptics from "expo-haptics";
import UI from "@shared/components/ui";
import { useTranslation } from "react-i18next";
import { NoteSymptom } from "@domain/diary/types";
import NewNoteFormStore from "@features/newDiaryNote/store/NewNoteFormStore";
import { useFormContext } from "@shared/form/formStore/FormContext";
import { getPainLevel } from "@domain/diary/painLevel";
import { painColors } from "@shared/components/painLevel/painColors";

const MIN_PAIN = 1;
const MAX_PAIN = 10;

const PainIntensity: React.FC<NoteSymptom> = ({
    strengthOfPain,
    ...props
}) => {
    const { t } = useTranslation();
    const newNoteFormStore = useFormContext<NewNoteFormStore>();

    // older notes may hold 0: show it as the minimum of the scale
    const value = Math.min(MAX_PAIN, Math.max(MIN_PAIN, strengthOfPain));
    const level = getPainLevel(value);
    const colors = painColors[level];

    const onValueChange = (next: number[]) => {
        if (next[0] === strengthOfPain) return;
        Haptics.selectionAsync().catch(() => { });
        newNoteFormStore.updateSymptom({ ...props, strengthOfPain: next[0] });
    };

    return (
        <UI.YStack gap="2-5">
            <UI.XStack items='center' justify="space-between" gap="2">
                <UI.Typo.Text fontSize="2" color="textMuted">
                    {t("screens.newDiaryNote.fields.painPower.title")}
                </UI.Typo.Text>

                <UI.XStack items="center" gap="2">
                    <UI.Typo.Text color="textSecondary" fontSize="1">
                        {t(`common.painLevel.${level}`)}
                    </UI.Typo.Text>
                    <UI.View
                        minW={28}
                        h={28}
                        px="1-5"
                        rounded={14}
                        items="center"
                        justify="center"
                        bg={colors.accent as any}
                    >
                        <UI.Typo.Text fontSize="2" fontWeight="800" color={colors.onAccent as any}>
                            {value}
                        </UI.Typo.Text>
                    </UI.View>
                </UI.XStack>
            </UI.XStack>

            <UI.Slider
                size="xs"
                value={[value]}
                min={MIN_PAIN}
                max={MAX_PAIN}
                step={1}
                activeColor={colors.accent}
                onValueChange={onValueChange}
                accessibilityLabel={t("screens.newDiaryNote.fields.painPower.title")}
            />

            <UI.XStack justify="space-between">
                <UI.Typo.Text fontSize="1" color="textFaint">{MIN_PAIN}</UI.Typo.Text>
                <UI.Typo.Text fontSize="1" color="textFaint">{MAX_PAIN}</UI.Typo.Text>
            </UI.XStack>
        </UI.YStack>
    );
};

export default observer(PainIntensity);
