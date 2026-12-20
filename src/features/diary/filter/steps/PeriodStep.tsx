import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import { ChevronLeft, X } from "@shared/components/icons";
import DateTimePicker, { useDefaultStyles } from "react-native-ui-datepicker";
import UI from "@shared/components/ui";
import { DATE_FORMAT } from "@utils/datetime.helper";
import { DiaryDayRange } from "@appTypes/diary/DiaryFilter";
import { toDayKey } from "@domain/time/localDay";
import { normalizeDayRange } from "../../utils/filterNotes";

type Field = "from" | "to";

interface DayFieldProps {
    label: string;
    value: string | null;
    active: boolean;
    onPress: () => void;
    onClear: () => void;
}

/** "From" / "To" box: tap to edit it in the calendar below, the cross leaves that side open */
const DayField: React.FC<DayFieldProps> = ({ label, value, active, onPress, onClear }) => {
    const { t } = useTranslation();

    return (
        <UI.Paper
            flex={1}
            flexDirection="row"
            items="center"
            gap="2"
            px="3"
            py="2"
            bg={active ? "green-2" : undefined}
            onPress={onPress}
            accessibilityRole="button"
        >
            <UI.YStack flex={1}>
                <UI.Typo.Text fontSize="1" color="textMuted">{label}</UI.Typo.Text>
                <UI.Typo.Text fontSize="2" color={value ? "color" : "textFaint"}>
                    {value ? dayjs(value).format(DATE_FORMAT) : t("screens.diary.filter.anyDay")}
                </UI.Typo.Text>
            </UI.YStack>
            {value && (
                <UI.Button
                    size="xs"
                    circular
                    chromeless
                    icon={X}
                    onPress={onClear}
                    accessibilityLabel={t("screens.diary.filter.clearDay")}
                />
            )}
        </UI.Paper>
    );
};

interface PeriodStepProps {
    value: DiaryDayRange | null;
    onDone: (range: DiaryDayRange) => void;
    onBack: () => void;
}

/**
 * Custom period "from … to …": each side is picked on its own, either may stay empty
 * (all notes since a day, or up to a day).
 */
const PeriodStep: React.FC<PeriodStepProps> = ({ value, onDone, onBack }) => {
    const { t, i18n } = useTranslation();
    const defaultStyles = useDefaultStyles();
    const [from, setFrom] = useState<string | null>(value?.from ?? null);
    const [to, setTo] = useState<string | null>(value?.to ?? null);
    const [field, setField] = useState<Field>(value?.from && !value.to ? "to" : "from");

    const today = new Date();
    const range = normalizeDayRange(from, to);
    const current = field === "from" ? from : to;

    const pick = (date: dayjs.ConfigType) => {
        if (!date) return;
        const day = toDayKey(date);
        if (field === "from") {
            setFrom(day);
            // the next tap most likely sets the end
            if (!to) setField("to");
        } else {
            setTo(day);
        }
    };

    return (
        <UI.YStack gap="3">
            <UI.XStack items="center" gap="2">
                <UI.Button size="md" circular chromeless icon={ChevronLeft} onPress={onBack} />
                <UI.Typo.H6>{t("screens.diary.filter.customPeriod")}</UI.Typo.H6>
            </UI.XStack>

            <UI.XStack gap="2">
                <DayField
                    label={t("screens.diary.filter.from")}
                    value={from}
                    active={field === "from"}
                    onPress={() => setField("from")}
                    onClear={() => { setFrom(null); setField("from"); }}
                />
                <DayField
                    label={t("screens.diary.filter.to")}
                    value={to}
                    active={field === "to"}
                    onPress={() => setField("to")}
                    onClear={() => { setTo(null); setField("to"); }}
                />
            </UI.XStack>

            <DateTimePicker
                // remount per field, so the calendar opens on that field's month
                key={field}
                mode="single"
                date={current ? dayjs(current).toDate() : undefined}
                onChange={({ date }) => pick(date)}
                styles={defaultStyles}
                // "to" can't be before "from", and neither can be in the future
                minDate={field === "to" && from ? dayjs(from).toDate() : undefined}
                maxDate={field === "from" && to ? dayjs(to).toDate() : today}
                locale={i18n.language}
            />

            <UI.Button size="xl" disabled={!range} opacity={range ? 1 : 0.5} onPress={() => range && onDone(range)}>
                {t("screens.diary.filter.done")}
            </UI.Button>
        </UI.YStack>
    );
};

export default PeriodStep;
