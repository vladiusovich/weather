import React from "react";
import { useTranslation } from "react-i18next";
import UI from "@shared/components/ui";
import { DayPressure, getMainChange, PressureLevel } from "../utils/pressure.utils";
import { formatPressureDelta, PressureUnit } from "../utils/pressureUnits";

/** Theme tokens shared with the Kp scale: green, amber, red */
export const PRESSURE_LEVEL_COLORS = {
    calm: "$kpQuiet",
    moderate: "$kpActive",
    strong: "$kpG3",
} as const satisfies Record<PressureLevel, string>;

type Props = {
    label: string;
    day: DayPressure;
    unit: PressureUnit;
};

/**
 * Сегодня   ● Умеренный перепад   −4.1 за сутки
 */
const PressureDayRow: React.FC<Props> = ({ label, day, unit }) => {
    const { t } = useTranslation();
    const main = getMainChange(day);

    return (
        <UI.XStack gap="$2" items="center">
            <UI.Typo.Text width={84} fontSize="$3" opacity={0.7} numberOfLines={1}>{label}</UI.Typo.Text>

            {day.level ? (
                <>
                    <UI.View width={8} height={8} rounded={4} bg={PRESSURE_LEVEL_COLORS[day.level]} />
                    <UI.Typo.Text flex={1} fontSize="$3" fontWeight="600" numberOfLines={1}>
                        {t(`meteo.pressure.levels.${day.level}`)}
                    </UI.Typo.Text>
                </>
            ) : (
                <UI.Typo.Text flex={1} fontSize="$3" opacity={0.5}>{t("meteo.pressure.noData")}</UI.Typo.Text>
            )}

            {main && (
                <UI.Typo.Text fontSize="$2" opacity={0.7}>
                    {formatPressureDelta(main.change.delta, unit)} {t(`meteo.pressure.window.${main.window}`)}
                </UI.Typo.Text>
            )}
        </UI.XStack>
    );
};

export default PressureDayRow;
