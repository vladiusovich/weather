import React from "react";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import UI from "@shared/components/ui";
import { TIME_FORMAT } from "@utils/datetime.helper";
import FactorValueRow from "@shared/components/weatherFactor/FactorValueRow";
import { DEFAULT_AIR_QUALITY_THRESHOLDS } from "@domain/factors/airQuality";
import { DayAirQuality, formatAqi } from "../utils/airQuality.utils";
import { EAQI_CATEGORY_COLORS } from "../utils/eaqiColors";
import PollutantGuidelineRows from "./PollutantGuidelineRows";

type Props = {
    title: string;
    day: DayAirQuality;
};

const time = (ms: number) => dayjs(ms).format(TIME_FORMAT);

/**
 * Tomorrow                                  Poor
 * Worst hour                                 62
 * at 18:00 · mostly PM2.5
 * Hours with the index from 40              9 h
 * Cleanest daytime hours          10:00–13:00
 * index up to 31
 * (pollutants against the WHO guidelines)
 */
const AirQualityDayCard: React.FC<Props> = ({ title, day }) => {
    const { t } = useTranslation();
    const { aqi, category, level, worstHour, dominant, elevatedHours, cleanest, pollutants } = day;

    const worstDetail = worstHour === null
        ? undefined
        : dominant
            ? t("meteo.airQuality.worstAtBy", {
                time: time(worstHour),
                pollutant: t(`meteo.airQuality.pollutants.${dominant}`),
            })
            : t("meteo.airQuality.worstAt", { time: time(worstHour) });

    return (
        <UI.Paper gap="3">
            <UI.XStack gap="2" items="center" justify="space-between">
                <UI.Typo.Text fontSize="2" fontWeight="600">{title}</UI.Typo.Text>
                {category && (
                    <UI.Typo.Text fontSize="1" fontWeight="600" color={EAQI_CATEGORY_COLORS[category]}>
                        {t(`meteo.airQuality.categories.${category}`)}
                    </UI.Typo.Text>
                )}
            </UI.XStack>

            <FactorValueRow
                label={t("meteo.airQuality.worstHour")}
                detail={worstDetail}
                value={aqi ? formatAqi(aqi.max) : "—"}
                level={level}
            />
            {elevatedHours !== null && elevatedHours > 0 && (
                <FactorValueRow
                    label={t("meteo.airQuality.elevatedHours", { value: DEFAULT_AIR_QUALITY_THRESHOLDS.aqi.moderate })}
                    value={t("meteo.airQuality.hours", { count: elevatedHours })}
                />
            )}
            {cleanest && level !== "calm" && (
                <FactorValueRow
                    label={t("meteo.airQuality.cleanest")}
                    detail={t("meteo.airQuality.indexUpTo", { value: formatAqi(cleanest.aqi) })}
                    value={t("meteo.pressure.range", { from: time(cleanest.start), to: time(cleanest.end) })}
                />
            )}

            <PollutantGuidelineRows pollutants={pollutants} />
        </UI.Paper>
    );
};

export default AirQualityDayCard;
