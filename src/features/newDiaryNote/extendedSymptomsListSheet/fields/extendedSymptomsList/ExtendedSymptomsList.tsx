import { observer } from "mobx-react-lite";
import React, { useState } from "react";
import { Plus } from "@shared/components/icons";
import UI from "@shared/components/ui";
import { useTranslation } from "react-i18next";
import NewNoteFormStore from "../../../store/NewNoteFormStore";
import Format from "@shared/components/format";
import useSymptomTranslation from "@shared/components/format/symptom/useSymptomTranslation";
import { useFormContext } from "@shared/form/formStore/FormContext";
import { searchSymptoms } from "@utils/symptoms.helper";

interface Props {
    searchingValue?: string;
    onSymptomAdded?: () => void;
}

const ExtendedSymptomsList: React.FC<Props> = ({ searchingValue = "", onSymptomAdded }) => {
    const { t } = useTranslation();
    const newNoteFormStore = useFormContext<NewNoteFormStore>();
    const { getTranslate } = useSymptomTranslation();
    const [adding, setAdding] = useState(false);

    const query = searchingValue.trim();
    const selectedSymptoms = newNoteFormStore.selectedSymptoms;
    const { filtered, hiddenMatch, canAdd } = searchSymptoms(
        newNoteFormStore.allSymptoms ?? [],
        searchingValue,
        (s) => getTranslate({ name: s.name, code: (s as { code?: string }).code }),
        selectedSymptoms.map((s) => s.id),
    );

    const onAdd = async () => {
        setAdding(true);
        try {
            if (hiddenMatch) {
                await newNoteFormStore.restoreSymptom(hiddenMatch.id);
            } else {
                await newNoteFormStore.addCustomSymptom(searchingValue);
            }
            onSymptomAdded?.();
        } finally {
            setAdding(false);
        }
    };

    return (
        <UI.YStack gap={"3"}>
            {query && filtered.length === 0 && (
                <UI.Typo.Text fontSize="2" color="textMuted" text="center">
                    {t("screens.newDiaryNote.extendedSymptomsList.emptySymptomsList")}
                </UI.Typo.Text>
            )}

            {canAdd && (
                <UI.Button
                    size="lg"
                    icon={Plus}
                    loading={adding}
                    disabled={adding}
                    onPress={onAdd}
                >
                    {t("screens.newDiaryNote.addSymptom.submit", { name: searchingValue.trim() })}
                </UI.Button>
            )}

            <UI.XStack
                items='stretch'
                gap="2"
                flexWrap='wrap'
            >
                {filtered.map((s) => (
                    <UI.Chip
                        key={s.id}
                        id={s.id}
                        label={<Format.Symptom {...s} />}
                        onPress={(id) => newNoteFormStore.addOrDeleteSymptom(id)}
                        size="md"
                        variant="outline"
                        selected={selectedSymptoms.some(i => i.id === s.id)}
                    />
                ))}
            </UI.XStack>

            {!query && (
                <UI.Typo.Text fontSize="1" color="textFaint" text="center">
                    {t("screens.newDiaryNote.addSymptom.hint")}
                </UI.Typo.Text>
            )}
        </UI.YStack>
    );
};

export default observer(ExtendedSymptomsList);
