import React from "react";
import { useTranslation } from "react-i18next";
import UI from "@shared/components/ui";
import { DayHumidity, formatHumidity } from "../utils/humidity.utils";
import { formatTemperature } from "@utils/temperature.helper";
import { FACTOR_LEVEL_COLORS } from "@shared/components/weatherFactor/levelColors";
import FactorValueRow from "@shared/components/weatherFactor/FactorValueRow";

type Props = {
    title: string;
    day: DayHumidity;
};

/**
 * Tomorrow                                 Muggy
 * Dew point, day's highest                  22°
 * 17° … 22°
 * Relative humidity                     55–90%
 * mean 72%
 * Hours of humid or muggy air             11 h
 */
const HumidityDayCard: React.FC<Props> = ({ title, day }) => {
    const { t } = useTranslation();
    const { dewPoint, humidity, humidHours, level } = day;

    return (
        <UI.Paper gap="$3">
            <UI.XStack gap="$2" items="center" justify="space-between">
                <UI.Typo.Text fontSize="$4" fontWeight="600">{title}</UI.Typo.Text>
                {level && (
                    <UI.Typo.Text fontSize="$3" fontWeight="600" color={FACTOR_LEVEL_COLORS[level]}>
                        {t(`meteo.humidity.levels.${level}`)}
                    </UI.Typo.Text>
                )}
            </UI.XStack>

            <FactorValueRow
                label={t("meteo.humidity.dewPointMax")}
                detail={dewPoint ? `${formatTemperature(dewPoint.min)} … ${formatTemperature(dewPoint.max)}` : undefined}
                value={dewPoint ? formatTemperature(dewPoint.max) : "—"}
                level={level}
            />
            <FactorValueRow
                label={t("meteo.humidity.relativeHumidity")}
                detail={humidity ? t("meteo.humidity.mean", { value: formatHumidity(humidity.mean) }) : undefined}
                value={humidity
                    ? t("meteo.pressure.range", { from: Math.round(humidity.min), to: formatHumidity(humidity.max) })
                    : "—"}
            />
            {humidHours !== null && humidHours > 0 && (
                <FactorValueRow
                    label={t("meteo.humidity.humidHours")}
                    value={t("meteo.humidity.hours", { count: humidHours })}
                />
            )}
        </UI.Paper>
    );
};

export default HumidityDayCard;
