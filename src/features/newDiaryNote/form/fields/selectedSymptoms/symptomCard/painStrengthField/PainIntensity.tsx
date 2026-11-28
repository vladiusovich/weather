import { observer } from "mobx-react-lite";
import React from "react";
import * as Haptics from "expo-haptics";
import UI from "src/shared/components/ui";
import { useTranslation } from "react-i18next";
import { Symptom } from "@appTypes/diary/DiaryHistoryItem";
import NewNoteFormStore from "src/features/newDiaryNote/store/NewNoteFormStore";
import { useFormContext } from "@shared/form/formStore/FormContext";
import { getPainLabelKey, getPainLevel, painColors } from "@utils/painLevel";

const MIN_PAIN = 1;
const MAX_PAIN = 10;

const PainIntensity: React.FC<Symptom> = ({
    strengthOfPain,
    ...props
}) => {
    const { t } = useTranslation();
    const form = useFormContext<NewNoteFormStore>();

    // older notes may hold 0: show it as the minimum of the scale
    const value = Math.min(MAX_PAIN, Math.max(MIN_PAIN, strengthOfPain));
    const colors = painColors[getPainLevel(value)];

    const onValueChange = (next: number[]) => {
        if (next[0] === strengthOfPain) return;
        Haptics.selectionAsync().catch(() => { });
        form.updateSymptom({ ...props, strengthOfPain: next[0] });
    };

    return (
        <UI.YStack gap='$2.5'>
            <UI.XStack items='center' justify="space-between" gap="$2">
                <UI.Typo.Text color="$color10">
                    {t("screens.newDiaryNote.fields.painPower.title")}
                </UI.Typo.Text>

                <UI.XStack items="center" gap="$2">
                    <UI.Typo.Text color="$color11" fontSize="$3">
                        {t(getPainLabelKey(value))}
                    </UI.Typo.Text>
                    <UI.View
                        minW={28}
                        height={28}
                        px="$1.5"
                        rounded={14}
                        items="center"
                        justify="center"
                        bg={colors.accent as any}
                    >
                        <UI.Typo.Text fontWeight="800" color={colors.onAccent as any}>
                            {value}
                        </UI.Typo.Text>
                    </UI.View>
                </UI.XStack>
            </UI.XStack>

            <UI.Slider
                size='$2'
                orientation='horizontal'
                value={[value]}
                min={MIN_PAIN}
                max={MAX_PAIN}
                step={1}
                activeColor={colors.accent}
                onValueChange={onValueChange}
                accessibilityLabel={t("screens.newDiaryNote.fields.painPower.title")}
            />

            <UI.XStack justify="space-between">
                <UI.Typo.Text fontSize="$1" color="$color9">{MIN_PAIN}</UI.Typo.Text>
                <UI.Typo.Text fontSize="$1" color="$color9">{MAX_PAIN}</UI.Typo.Text>
            </UI.XStack>
        </UI.YStack>
    );
};

export default observer(PainIntensity);
