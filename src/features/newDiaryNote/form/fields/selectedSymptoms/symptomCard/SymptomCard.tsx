import { observer } from "mobx-react-lite";
import React from "react";
import UI from "@shared/components/ui";
import { X } from "@tamagui/lucide-icons-2";
import { useTranslation } from "react-i18next";
import PainIntensity from "./painStrengthField/PainIntensity";
import NewNoteFormStore from "../../../../store/NewNoteFormStore";
import Format from "@shared/components/format";
import { Symptom } from "@appTypes/diary/DiaryHistoryItem";
import { useFormContext } from "@shared/form/formStore/FormContext";

const SymptomCard: React.FC<Symptom> = ({
    ...props
}) => {
    const { t } = useTranslation();
    const newNoteFormStore = useFormContext<NewNoteFormStore>();

    return (
        <UI.Paper p="$3" bg="$background02">
            <UI.YStack gap='$2'>
                <UI.XStack gap='$3' items="center" justify={"space-between"}>
                    <UI.Typo.H6 flex={1}>
                        <Format.Symptom {...props} />
                    </UI.Typo.H6>
                    {/* 36px target + hitSlop: easy to hit with a thumb */}
                    <UI.Button
                        size="$3"
                        circular
                        chromeless
                        icon={<X size={18} color="$color10" />}
                        hitSlop={6}
                        onPress={() => newNoteFormStore.deleteSymptom(props.id)}
                        accessibilityLabel={t("screens.newDiaryNote.removeSymptom")}
                    />
                </UI.XStack>

                <PainIntensity {...props} />
            </UI.YStack>
        </UI.Paper>
    );
};

export default observer(SymptomCard);
