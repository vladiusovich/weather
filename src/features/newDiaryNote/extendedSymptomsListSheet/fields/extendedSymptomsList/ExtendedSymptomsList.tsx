import { observer } from "mobx-react-lite";
import React, { useState } from "react";
import { Plus } from "@tamagui/lucide-icons";
import UI from "src/shared/components/ui";
import { useTranslation } from "react-i18next";
import NewNoteFormStore from "../../../store/NewNoteFormStore";
import Format from "src/shared/components/format";
import useSymptomTranslation from "src/shared/components/format/symptom/useSymptomTranslation";
import { useFormContext } from "@shared/form/formStore/FormContext";

interface Props {
    searchingValue?: string;
    onSymptomAdded?: () => void;
}

const normalize = (s: string) => s.trim().toLocaleLowerCase();

const ExtendedSymptomsList: React.FC<Props> = ({ searchingValue = "", onSymptomAdded }) => {
    const { t } = useTranslation();
    const form = useFormContext<NewNoteFormStore>();
    const { getTranslate } = useSymptomTranslation();
    const [adding, setAdding] = useState(false);

    const query = normalize(searchingValue);
    const symptoms = form.allSymptoms ?? [];
    const selectedSymptoms = form.selectedSymptoms;

    // match against what the user sees (translated) and the raw stored name
    const withLabels = symptoms.map((s) => ({
        s,
        label: normalize(getTranslate({ name: s.name, code: (s as { code?: string }).code })),
        raw: normalize(s.name),
    }));

    const filtered = query
        ? withLabels.filter(({ label, raw }) => label.includes(query) || raw.includes(query))
        : withLabels;

    const exactMatch = withLabels.some(({ label, raw }) => label === query || raw === query);
    const canAdd = query.length > 0 && !exactMatch;

    const onAdd = async () => {
        setAdding(true);
        try {
            await form.addCustomSymptom(searchingValue);
            onSymptomAdded?.();
        } finally {
            setAdding(false);
        }
    };

    return (
        <UI.YStack gap={"$3"}>
            {query && filtered.length === 0 && (
                <UI.Typo.Text color="$color10" text="center">
                    {t("screens.newDiaryNote.extendedSymptomsList.emptySymptomsList")}
                </UI.Typo.Text>
            )}

            {canAdd && (
                <UI.Button
                    size="$4"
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
                gap='$2'
                flexWrap='wrap'
            >
                {filtered.map(({ s }) => (
                    <UI.Chip
                        key={s.id}
                        id={s.id}
                        label={<Format.Symptom {...s} />}
                        onPress={(id) => form.addOrDeleteSymptom(id)}
                        size="md"
                        variant="outline"
                        selected={selectedSymptoms.some(i => i.id === s.id)}
                    />
                ))}
            </UI.XStack>

            {!query && (
                <UI.Typo.Text fontSize="$2" color="$color9" text="center">
                    {t("screens.newDiaryNote.addSymptom.hint")}
                </UI.Typo.Text>
            )}
        </UI.YStack>
    );
};

export default observer(ExtendedSymptomsList);
