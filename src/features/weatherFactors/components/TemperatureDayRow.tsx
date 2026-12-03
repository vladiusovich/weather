import React from "react";
import { useTranslation } from "react-i18next";
import UI from "@shared/components/ui";
import { DayTemperature, formatTemperatureDelta } from "../utils/temperature.utils";
import useTemperatureLevelLabel from "../hooks/useTemperatureLevelLabel";
import { FACTOR_LEVEL_COLORS } from "./levelColors";

type Props = {
    label: string;
    day: DayTemperature;
};

/**
 * Сегодня   ● Заметное похолодание   −6.4° к вчера
 */
const TemperatureDayRow: React.FC<Props> = ({ label, day }) => {
    const { t } = useTranslation();
    const levelLabel = useTemperatureLevelLabel()(day);

    return (
        <UI.XStack gap="$2" items="center">
            <UI.Typo.Text width={84} fontSize="$3" opacity={0.7} numberOfLines={1}>{label}</UI.Typo.Text>

            {day.level && levelLabel ? (
                <>
                    <UI.View width={8} height={8} rounded={4} bg={FACTOR_LEVEL_COLORS[day.level]} />
                    <UI.Typo.Text flex={1} fontSize="$3" fontWeight="600" numberOfLines={1}>{levelLabel}</UI.Typo.Text>
                </>
            ) : (
                <UI.Typo.Text flex={1} fontSize="$3" opacity={0.5}>{t("meteo.pressure.noData")}</UI.Typo.Text>
            )}

            {day.delta !== null && (
                <UI.Typo.Text fontSize="$2" opacity={0.7}>
                    {formatTemperatureDelta(day.delta)} {t("meteo.temperature.vsPreviousDay")}
                </UI.Typo.Text>
            )}
        </UI.XStack>
    );
};

export default TemperatureDayRow;
