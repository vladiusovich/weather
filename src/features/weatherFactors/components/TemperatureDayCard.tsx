import React from "react";
import { useTranslation } from "react-i18next";
import UI from "@shared/components/ui";
import { DayTemperature, DayTemperatureSummary, formatTemperature, formatTemperatureDelta } from "../utils/temperature.utils";
import { FACTOR_LEVEL_COLORS } from "./levelColors";
import useTemperatureLevelLabel from "../hooks/useTemperatureLevelLabel";
import { FactorLevel } from "../utils/levels.utils";

type Props = {
    title: string;
    previousTitle: string;
    day: DayTemperature;
};

const range = (s: DayTemperatureSummary) => `${formatTemperature(s.min)} … ${formatTemperature(s.max)}`;

type RowProps = {
    label: string;
    detail?: string;
    value: string;
    color?: (typeof FACTOR_LEVEL_COLORS)[FactorLevel];
};

const Row: React.FC<RowProps> = ({ label, detail, value, color }) => (
    <UI.XStack gap="$3" items="center">
        <UI.YStack flex={1}>
            <UI.Typo.Text fontSize="$3">{label}</UI.Typo.Text>
            {detail && <UI.Typo.Text fontSize="$1" opacity={0.6}>{detail}</UI.Typo.Text>}
        </UI.YStack>
        <UI.Typo.Text fontSize="$4" fontWeight="600" color={color}>{value}</UI.Typo.Text>
    </UI.XStack>
);

/**
 * Завтра                        Заметное похолодание
 * Средняя за день                               −4.2°
 * −7° … −1°
 * Средняя накануне                              +2.2°
 * Изменение средней                             −6.4°
 */
const TemperatureDayCard: React.FC<Props> = ({ title, previousTitle, day }) => {
    const { t } = useTranslation();
    const levelLabel = useTemperatureLevelLabel()(day);
    const { summary, previous, delta } = day;

    return (
        <UI.Paper gap="$3">
            <UI.XStack gap="$2" items="center" justify="space-between">
                <UI.Typo.Text fontSize="$4" fontWeight="600">{title}</UI.Typo.Text>
                {day.level && levelLabel && (
                    <UI.Typo.Text fontSize="$3" fontWeight="600" color={FACTOR_LEVEL_COLORS[day.level]}>
                        {levelLabel}
                    </UI.Typo.Text>
                )}
            </UI.XStack>

            <Row
                label={t("meteo.temperature.dayMean")}
                detail={summary ? range(summary) : undefined}
                value={summary ? formatTemperatureDelta(summary.mean) : "—"}
            />
            <Row
                label={previousTitle}
                detail={previous ? range(previous) : undefined}
                value={previous ? formatTemperatureDelta(previous.mean) : "—"}
            />
            <Row
                label={t("meteo.temperature.change")}
                value={delta !== null ? formatTemperatureDelta(delta) : "—"}
                color={day.level ? FACTOR_LEVEL_COLORS[day.level] : undefined}
            />
        </UI.Paper>
    );
};

export default TemperatureDayCard;
