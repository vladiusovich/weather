import React, { useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { ScrollView } from "react-native";
import { ChevronRight, EyeOff, Plus } from "@shared/components/icons";
import UI, { ListItemProps } from "@shared/components/ui";
import useAppContext from "@hooks/useAppContext";
import useSymptomTranslation from "@shared/components/format/symptom/useSymptomTranslation";
import { Symptom } from "@domain/diary/types";
import SymptomActionsSheet from "./SymptomActionsSheet";
import { SymptomNameError, validateSymptomName } from "@domain/diary/symptomName";
import { sortSymptomsForManagement } from "../utils/sortSymptoms";

/** Settings screen to add, rename, hide and delete symptoms */
const Symptoms = () => {
    const { t } = useTranslation();
    const { appStore } = useAppContext();
    const symptomsStore = appStore.diary.symptoms;
    const { getTranslate } = useSymptomTranslation();

    const [newName, setNewName] = useState("");
    const [addError, setAddError] = useState<SymptomNameError>();
    const [adding, setAdding] = useState(false);
    const [selected, setSelected] = useState<Symptom | null>(null);

    useEffect(() => {
        symptomsStore.fetch();
    }, [symptomsStore]);

    const getLabel = (s: Symptom) => getTranslate({ name: s.name });
    const usageOf = (s: Symptom) => symptomsStore.usage[s.id] ?? 0;

    // names shown in the diary come from the history store: reload it after a rename
    const refreshHistory = () => {
        appStore.diary.history.fetch();
    };

    const add = async () => {
        const error = validateSymptomName(newName, symptomsStore.all, getLabel);
        if (error) {
            setAddError(error);
            return;
        }

        setAdding(true);
        try {
            await symptomsStore.add({ name: newName.trim() });
            setNewName("");
        } catch (e) {
            console.warn("Symptoms: failed to add a symptom", e);
        } finally {
            setAdding(false);
        }
    };

    const rename = async (symptom: Symptom, name: string) => {
        // unchanged name: nothing to save
        if (name.trim() === getLabel(symptom)) return undefined;

        const error = validateSymptomName(name, symptomsStore.all, getLabel, symptom.id);
        if (error) return error;

        await symptomsStore.rename(symptom.id, name);
        refreshHistory();
        return undefined;
    };

    const toggleHidden = (symptom: Symptom) => {
        symptomsStore.setHidden(symptom.id, !symptom.isHidden).catch((e) => {
            console.warn("Symptoms: failed to change visibility", e);
        });
    };

    const remove = (symptom: Symptom) => {
        symptomsStore.delete(symptom.id).catch((e) => {
            console.warn("Symptoms: failed to delete a symptom", e);
        });
    };

    const items: ListItemProps[] = sortSymptomsForManagement(symptomsStore.all, getLabel).map((s) => {
        const usage = usageOf(s);

        return {
            id: s.id,
            title: getLabel(s),
            subTitle: usage > 0
                ? t("screens.symptoms.usage", { count: usage })
                : t("screens.symptoms.unused"),
            icon: s.isHidden ? EyeOff : undefined,
            opacity: s.isHidden ? 0.6 : 1,
            iconAfter: ChevronRight,
            onPress: () => setSelected(s),
        };
    });

    const canAdd = newName.trim().length > 0 && !adding;

    return (
        <>
            <UI.ScreenWrapper
                Component={ScrollView}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ gap: 16 }}
            >
                <UI.YStack gap="2">
                    <UI.XStack gap="2" items="center">
                        <UI.YStack flex={1}>
                            <UI.Input
                                value={newName}
                                placeholder={t("screens.symptoms.newPlaceholder")}
                                onValueChange={(v) => {
                                    setNewName(v);
                                    setAddError(undefined);
                                }}
                                error={!!addError}
                                onSubmitEditing={add}
                                returnKeyType="done"
                            />
                        </UI.YStack>
                        <UI.Button
                            size="lg"
                            icon={Plus}
                            loading={adding}
                            disabled={!canAdd}
                            opacity={canAdd ? 1 : 0.5}
                            onPress={add}
                        >
                            {t("screens.symptoms.add")}
                        </UI.Button>
                    </UI.XStack>
                    {addError && (
                        <UI.Typo.Text color="red-10" fontSize="1">
                            {t(`screens.symptoms.errors.${addError}`)}
                        </UI.Typo.Text>
                    )}
                    <UI.Typo.Text color="textMuted" fontSize="1">
                        {t("screens.symptoms.hint")}
                    </UI.Typo.Text>
                </UI.YStack>

                <UI.List items={items} />
            </UI.ScreenWrapper>

            <SymptomActionsSheet
                symptom={selected}
                label={selected ? getLabel(selected) : ""}
                usage={selected ? usageOf(selected) : 0}
                onClose={() => setSelected(null)}
                onRename={rename}
                onToggleHidden={toggleHidden}
                onDelete={remove}
            />
        </>
    );
};

export default observer(Symptoms);
