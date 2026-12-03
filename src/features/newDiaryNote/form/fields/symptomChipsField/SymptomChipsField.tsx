import { observer } from "mobx-react-lite";
import React from "react";
import UI from "@shared/components/ui";
import { useTranslation } from "react-i18next";
import { History, Plus, Smile } from "@tamagui/lucide-icons-2";
import { useFormContext } from "@shared/form/formStore/FormContext";
import Format from "@shared/components/format";
import NewNoteFormStore from "@features/newDiaryNote/store/NewNoteFormStore";
import Chip from "@shared/components/ui/chip/Chip";

interface Props {
    onPressOpen: () => void;
}

const SymptomChipsField: React.FC<Props> = ({ onPressOpen }) => {
    const { t } = useTranslation();
    const newNoteFormStore = useFormContext<NewNoteFormStore>();

    const feelingGood = newNoteFormStore.values.feelingGood;
    const showRepeat = !newNoteFormStore.isEditing
        && !!newNoteFormStore.lastNote
        && newNoteFormStore.selectedSymptoms.length === 0
        && !feelingGood;

    return (
        <UI.YStack gap={"$3"}>
            <UI.YStack gap={"$1"}>
                <UI.Typo.H5 color={"$color12"} fontWeight={900}>
                    {t("screens.newDiaryNote.symptomsSection.howAreYou")}
                </UI.Typo.H5>

                <UI.Typo.SizableText size={"$3"} color={"$color08"}>
                    {t("screens.newDiaryNote.symptomsSection.description")}
                </UI.Typo.SizableText>
            </UI.YStack>

            {showRepeat && (
                <UI.Button
                    size="$3"
                    self="flex-start"
                    chromeless
                    icon={History}
                    px="$2"
                    onPress={() => newNoteFormStore.repeatLastNote()}
                >
                    {t("screens.newDiaryNote.symptomsSection.buttons.repeatLast")}
                </UI.Button>
            )}

            <UI.XStack
                items='stretch'
                gap='$2'
                flexWrap='wrap'
            >
                <Chip
                    id="feelingGood"
                    icon={<Smile size={16} color={feelingGood ? "$green10" : "$color10"} />}
                    label={t("screens.newDiaryNote.symptomsSection.feelingGood")}
                    onPress={() => newNoteFormStore.setFeelingGood(!feelingGood)}
                    size="md"
                    variant="outline"
                    selected={feelingGood}
                />
                {newNoteFormStore.popularSymptoms.map((i) => (
                    <Chip
                        key={i.id}
                        id={i.id}
                        label={<Format.Symptom {...i} />}
                        onPress={(id) => newNoteFormStore.addOrDeleteSymptom(id)}
                        size="md"
                        variant="outline"
                        selected={newNoteFormStore.selectedSymptoms.some(s => s.id === i.id)}
                    />
                ))}
                <Chip
                    id="more"
                    icon={<Plus size={16} />}
                    label={t("screens.newDiaryNote.symptomsSection.buttons.addNew")}
                    onPress={onPressOpen}
                    size="md"
                    variant="solid"
                />
            </UI.XStack>
        </UI.YStack>
    );
};

export default observer(SymptomChipsField);
