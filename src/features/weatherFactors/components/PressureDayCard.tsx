import React from "react";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import UI from "@shared/components/ui";
import { TIME_FORMAT } from "@utils/datetime.helper";
import { DayPressure, PressureChange } from "../utils/pressure.utils";
import { formatPressureDelta, PressureUnit } from "../utils/pressureUnits";
import { PRESSURE_LEVEL_COLORS } from "./PressureDayRow";

type Props = {
    title: string;
    day: DayPressure;
    unit: PressureUnit;
};

const ChangeRow: React.FC<{ label: string; detail: string; change: PressureChange | null; unit: PressureUnit }> = ({
    label, detail, change, unit,
}) => {
    const { t } = useTranslation();
    const unitLabel = t(`meteo.pressure.unit.${unit}`);

    return (
        <UI.XStack gap="$3" items="center">
            <UI.YStack flex={1}>
                <UI.Typo.Text fontSize="$3">{label}</UI.Typo.Text>
                {change && <UI.Typo.Text fontSize="$1" opacity={0.6}>{detail}</UI.Typo.Text>}
            </UI.YStack>
            {change ? (
                <UI.Typo.Text fontSize="$4" fontWeight="600" color={PRESSURE_LEVEL_COLORS[change.level]}>
                    {formatPressureDelta(change.delta, unit)} {unitLabel}
                </UI.Typo.Text>
            ) : (
                <UI.Typo.Text fontSize="$3" opacity={0.5}>—</UI.Typo.Text>
            )}
        </UI.XStack>
    );
};

/**
 * Завтра                    Сильный перепад
 * Изменение за сутки               −5.1 мм рт. ст.
 * к 18:00
 * Самый резкий скачок за 3 часа    −4.6 мм рт. ст.
 * 15:00–18:00
 */
const PressureDayCard: React.FC<Props> = ({ title, day, unit }) => {
    const { t } = useTranslation();
    const time = (ms: number) => dayjs(ms).format(TIME_FORMAT);

    return (
        <UI.Paper gap="$3">
            <UI.XStack gap="$2" items="center" justify="space-between">
                <UI.Typo.Text fontSize="$4" fontWeight="600">{title}</UI.Typo.Text>
                {day.level && (
                    <UI.Typo.Text fontSize="$3" fontWeight="600" color={PRESSURE_LEVEL_COLORS[day.level]}>
                        {t(`meteo.pressure.levels.${day.level}`)}
                    </UI.Typo.Text>
                )}
            </UI.XStack>

            <ChangeRow
                label={t("meteo.pressure.change24h")}
                detail={day.change24h ? t("meteo.pressure.until", { time: time(day.change24h.to) }) : ""}
                change={day.change24h}
                unit={unit}
            />
            <ChangeRow
                label={t("meteo.pressure.change3h")}
                detail={day.change3h
                    ? t("meteo.pressure.range", { from: time(day.change3h.from), to: time(day.change3h.to) })
                    : ""}
                change={day.change3h}
                unit={unit}
            />
        </UI.Paper>
    );
};

export default PressureDayCard;
