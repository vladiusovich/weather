import React, { useMemo, useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import useAppContext from "@hooks/useAppContext";
import UI from "@shared/components/ui";
import { DiaryDayRange, DiaryFilter, DiaryFilterPeriod } from "@appTypes/diary/DiaryFilter";
import { collectNoteSymptoms, formatDayRange, pickShownSymptoms } from "../utils/filterNotes";
import useSymptomOptionLabel from "./useSymptomOptionLabel";
import SymptomOptionChip from "./SymptomOptionChip";
import SymptomsStep from "./steps/SymptomsStep";
import PeriodStep from "./steps/PeriodStep";

const PRESET_PERIODS: DiaryFilterPeriod[] = ["all", "week", "month", "quarter"];

/** Most frequent symptoms shown right away; the rest are in the full list */
const SHOWN_SYMPTOMS = 5;

type Step = "main" | "period" | "symptoms";

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <UI.YStack gap="$2">
        <UI.Typo.Text fontSize="$3" fontWeight="600" color="$color11">{title}</UI.Typo.Text>
        {children}
    </UI.YStack>
);

/**
 * Diary filter: search, period (preset or custom days) and symptoms. Changes are a draft until "Apply",
 * so the list behind the sheet doesn't jump on every tap. The calendar and the full symptom list
 * are steps of the same sheet instead of sheets stacked on top of it.
 */
const DiaryFilterSheet: React.FC = () => {
    const { t } = useTranslation();
    const { appStore } = useAppContext();
    const { diaryFilterStore } = appStore.diary;
    const notes = appStore.diary.history.data;
    const isOpen = diaryFilterStore.isSheetOpen;
    const getLabel = useSymptomOptionLabel();

    const [draft, setDraft] = useState<DiaryFilter>(diaryFilterStore.value);
    const [step, setStep] = useState<Step>("main");
    const [wasOpen, setWasOpen] = useState(isOpen);

    // every opening starts from the applied filter (state reset during render, not in an effect)
    if (isOpen !== wasOpen) {
        setWasOpen(isOpen);
        if (isOpen) {
            setDraft(diaryFilterStore.value);
            setStep("main");
        }
    }

    const symptoms = useMemo(() => collectNoteSymptoms(notes), [notes]);
    const shownSymptoms = pickShownSymptoms(symptoms, draft.symptomIds, SHOWN_SYMPTOMS);
    const moreCount = symptoms.length - shownSymptoms.length;

    const toggleSymptom = (id: string) => {
        setDraft((d) => ({
            ...d,
            symptomIds: d.symptomIds.includes(id)
                ? d.symptomIds.filter((i) => i !== id)
                : [...d.symptomIds, id],
        }));
    };

    const setCustomRange = (range: DiaryDayRange) => {
        setDraft((d) => ({ ...d, period: "custom", range }));
        setStep("main");
    };

    const close = () => diaryFilterStore.closeSheet();

    const apply = () => {
        diaryFilterStore.apply(draft);
        close();
    };

    const reset = () => {
        diaryFilterStore.reset();
        close();
    };

    const isCustom = draft.period === "custom" && draft.range !== null;
    const rangeTexts = {
        since: (date: string) => t("screens.diary.filter.since", { date }),
        until: (date: string) => t("screens.diary.filter.until", { date }),
    };

    return (
        <UI.SheetView
            open={isOpen}
            onClose={close}
            snapPointsMode="fit"
            moveOnKeyboardChange
        >
            {step === "period" && (
                <PeriodStep value={draft.range} onDone={setCustomRange} onBack={() => setStep("main")} />
            )}

            {step === "symptoms" && (
                <SymptomsStep
                    options={symptoms}
                    selectedIds={draft.symptomIds}
                    onToggle={toggleSymptom}
                    onDone={() => setStep("main")}
                />
            )}

            {step === "main" && (
                <UI.YStack gap="$4">
                    <UI.Typo.H6>{t("screens.diary.filter.title")}</UI.Typo.H6>

                    <UI.YStack gap="$1.5">
                        <UI.Searchbar
                            placeholder={t("screens.diary.filter.searchPlaceholder")}
                            value={draft.query}
                            onValueChange={(query) => setDraft((d) => ({ ...d, query }))}
                            bg="$background06"
                            returnKeyType="search"
                            onSubmitEditing={apply}
                        />
                        <UI.Typo.Text fontSize="$2" color="$color10">
                            {t("screens.diary.filter.searchHint")}
                        </UI.Typo.Text>
                    </UI.YStack>

                    <Section title={t("screens.diary.filter.period")}>
                        <UI.XStack gap="$2" flexWrap="wrap">
                            {PRESET_PERIODS.map((p) => (
                                <UI.Chip
                                    key={p}
                                    id={p}
                                    size="sm"
                                    label={t(`screens.diary.filter.periods.${p}`)}
                                    selected={draft.period === p}
                                    onPress={() => setDraft((d) => ({ ...d, period: p }))}
                                />
                            ))}
                            <UI.Chip
                                id="custom"
                                size="sm"
                                label={isCustom && draft.range
                                    ? formatDayRange(draft.range, rangeTexts)
                                    : t("screens.diary.filter.periods.custom")}
                                selected={isCustom}
                                onPress={() => setStep("period")}
                            />
                        </UI.XStack>
                    </Section>

                    {symptoms.length > 0 && (
                        <Section title={t("screens.diary.filter.symptoms")}>
                            <UI.XStack gap="$2" flexWrap="wrap">
                                {shownSymptoms.map((o) => (
                                    <SymptomOptionChip
                                        key={o.id}
                                        option={o}
                                        label={getLabel(o)}
                                        selected={draft.symptomIds.includes(o.id)}
                                        onPress={toggleSymptom}
                                    />
                                ))}
                                {moreCount > 0 && (
                                    <UI.Chip
                                        id="more"
                                        size="sm"
                                        variant="solid"
                                        label={t("screens.diary.filter.more", { count: moreCount })}
                                        onPress={() => setStep("symptoms")}
                                    />
                                )}
                            </UI.XStack>
                            <UI.Typo.Text fontSize="$2" color="$color10">
                                {t("screens.diary.filter.symptomsHint")}
                            </UI.Typo.Text>
                        </Section>
                    )}

                    <UI.XStack gap="$2">
                        <UI.Button flex={1} size="$5" onPress={reset}>
                            {t("screens.diary.filter.reset")}
                        </UI.Button>
                        <UI.Button
                            flex={1}
                            size="$5"
                            bg="$accent1"
                            color="$accent12"
                            pressStyle={{ bg: "$accent2" }}
                            onPress={apply}
                        >
                            {t("common.actions.apply")}
                        </UI.Button>
                    </UI.XStack>
                </UI.YStack>
            )}
        </UI.SheetView>
    );
};

export default observer(DiaryFilterSheet);
