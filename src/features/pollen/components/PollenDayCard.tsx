import React from "react";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import UI from "@shared/components/ui";
import { TIME_FORMAT } from "@utils/datetime.helper";
import { FACTOR_LEVEL_COLORS } from "@shared/components/weatherFactor/levelColors";
import FactorValueRow from "@shared/components/weatherFactor/FactorValueRow";
import { DayPollen, formatPollen } from "../utils/pollen.utils";

type Props = {
    title: string;
    day: DayPollen;
};

/**
 * Today                                    High
 * Daily mean, grains/m³
 * Birch                                     120
 * peak 310 at 14:00
 * Alder                                      12
 * peak 25 at 13:00
 */
const PollenDayCard: React.FC<Props> = ({ title, day }) => {
    const { t } = useTranslation();
    const { level, types } = day;

    return (
        <UI.Paper gap="$3">
            <UI.XStack gap="$2" items="center" justify="space-between">
                <UI.Typo.Text fontSize="$4" fontWeight="600">{title}</UI.Typo.Text>
                {level ? (
                    <UI.Typo.Text fontSize="$3" fontWeight="600" color={FACTOR_LEVEL_COLORS[level]}>
                        {t(`meteo.pollen.levels.${level}`)}
                    </UI.Typo.Text>
                ) : (
                    <UI.Typo.Text fontSize="$3" opacity={0.5}>{t("meteo.pressure.noData")}</UI.Typo.Text>
                )}
            </UI.XStack>

            {level && !types.length && (
                <UI.Typo.Text fontSize="$3" opacity={0.7}>{t("meteo.pollen.noneDay")}</UI.Typo.Text>
            )}
            {types.length > 0 && (
                <UI.YStack gap="$2">
                    <UI.Typo.Text fontSize="$2" opacity={0.7}>{t("meteo.pollen.dayMean")}</UI.Typo.Text>
                    {types.map(d => (
                        <FactorValueRow
                            key={d.type}
                            label={t(`meteo.pollen.types.${d.type}`)}
                            detail={t("meteo.pollen.peak", {
                                value: formatPollen(d.peak),
                                time: dayjs(d.peakHour).format(TIME_FORMAT),
                            })}
                            value={formatPollen(d.mean)}
                            level={d.level}
                        />
                    ))}
                </UI.YStack>
            )}
        </UI.Paper>
    );
};

export default PollenDayCard;
