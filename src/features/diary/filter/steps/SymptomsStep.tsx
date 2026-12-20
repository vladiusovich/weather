import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ChevronLeft } from "@shared/components/icons";
import UI from "@shared/components/ui";
import { NoteSymptomOption, searchSymptomOptions } from "../../utils/filterNotes";
import useSymptomOptionLabel from "../useSymptomOptionLabel";
import SymptomOptionChip from "../SymptomOptionChip";

interface SymptomsStepProps {
    options: NoteSymptomOption[];
    selectedIds: string[];
    onToggle: (id: string) => void;
    onDone: () => void;
}

/** Every symptom met in the diary, with a search: the filter's main step shows only the frequent ones */
const SymptomsStep: React.FC<SymptomsStepProps> = ({ options, selectedIds, onToggle, onDone }) => {
    const { t } = useTranslation();
    const getLabel = useSymptomOptionLabel();
    const [query, setQuery] = useState("");

    const found = useMemo(() => searchSymptomOptions(options, query, getLabel), [options, query, getLabel]);

    return (
        <UI.YStack gap="3">
            <UI.XStack items="center" gap="2">
                <UI.Button size="md" circular chromeless icon={ChevronLeft} onPress={onDone} />
                <UI.Typo.H6>{t("screens.diary.filter.allSymptoms")}</UI.Typo.H6>
            </UI.XStack>

            <UI.Searchbar
                placeholder={t("screens.diary.filter.searchSymptom")}
                value={query}
                onValueChange={setQuery}
                bg="surfaceField"
            />

            <UI.ScrollView
                h="72"
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >
                {found.length === 0 ? (
                    <UI.Typo.Text fontSize="2" color="textMuted" text="center" pt="4">
                        {t("screens.diary.filter.noSymptomsFound")}
                    </UI.Typo.Text>
                ) : (
                    <UI.XStack gap="2" flexWrap="wrap">
                        {found.map((o) => (
                            <SymptomOptionChip
                                key={o.id}
                                option={o}
                                label={getLabel(o)}
                                selected={selectedIds.includes(o.id)}
                                withCount
                                onPress={onToggle}
                            />
                        ))}
                    </UI.XStack>
                )}
            </UI.ScrollView>

            <UI.Button size="xl" onPress={onDone}>
                {t("screens.diary.filter.done")}
            </UI.Button>
        </UI.YStack>
    );
};

export default SymptomsStep;
