import React from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { Spinner } from "tamagui";
import { RatedFactor } from "@domain/factors/dayIndex";
import { Cloudy } from "@shared/components/icons";
import UI from "@shared/components/ui";
import FactorCard from "@shared/components/weatherFactor/FactorCard";
import { FACTOR_LEVEL_COLORS } from "@shared/components/weatherFactor/levelColors";
import useWeatherLoad from "../hooks/useWeatherLoad";
import { capitalizeFirst } from "../utils/weatherLoad.utils";

/**
 * Today's weather load in short, under the current weather; opens the screen with the next days.
 * ┌──────────────────────────────────────┐
 * │ ☁ Weather load          ● Moderate › │
 * │ Pressure, geomagnetic activity       │
 * └──────────────────────────────────────┘
 */
const WeatherLoadCard: React.FC = () => {
    const { t } = useTranslation();
    const { days: [today], hasData, isLoading } = useWeatherLoad();
    const { level, reasons, missing } = today.index;

    if (!isLoading && !hasData) {
        return null;
    }

    const toNames = (factors: RatedFactor[]) => factors.map(f => t(`meteo.weatherLoad.factors.${f}`)).join(", ");

    const value = level ? (
        <UI.XStack gap="1-5" items="center">
            <UI.View w="2" h="2" rounded="10" bg={FACTOR_LEVEL_COLORS[level]} />
            <UI.Typo.Text fontSize="2" fontWeight="600">{t(`meteo.weatherLoad.levels.${level}`)}</UI.Typo.Text>
        </UI.XStack>
    ) : (
        <UI.Typo.Text fontSize="1" opacity={0.5}>{t("meteo.pressure.noData")}</UI.Typo.Text>
    );

    return (
        <FactorCard
            href="/weatherLoad"
            icon={<Cloudy size={20} strokeWidth={1.5} />}
            title={t("meteo.weatherLoad.title")}
            value={isLoading ? <Spinner size="small" color="accentIcon" /> : value}
        >
            {!isLoading && reasons.length > 0 && (
                <UI.Typo.Text fontSize="1" opacity={0.7}>{capitalizeFirst(toNames(reasons))}</UI.Typo.Text>
            )}
            {!isLoading && missing.length > 0 && (
                <UI.Typo.Text fontSize="1" opacity={0.5}>
                    {t("meteo.weatherLoad.noData", { factors: toNames(missing) })}
                </UI.Typo.Text>
            )}
        </FactorCard>
    );
};

export default observer(WeatherLoadCard);
