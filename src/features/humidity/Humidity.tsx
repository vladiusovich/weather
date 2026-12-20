import React, { useMemo } from "react";
import { ScrollView } from "react-native";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import UI from "@shared/components/ui";
import useHumidity from "./hooks/useHumidity";
import HourlyChart from "@shared/components/weatherFactor/HourlyChart";
import HumidityDayCard from "./components/HumidityDayCard";
import FactorValueRow from "@shared/components/weatherFactor/FactorValueRow";
import { FACTOR_LEVEL_COLORS } from "@shared/components/weatherFactor/levelColors";
import { DEFAULT_HUMIDITY_THRESHOLDS } from "@domain/factors/humidity";
import { formatHumidity, INDOOR_TEMPERATURE } from "./utils/humidity.utils";
import { formatTemperature } from "@utils/temperature.helper";

const PERCENT_DOMAIN: [number, number] = [0, 100];

/**
 * Relative humidity and dew point now, today's and tomorrow's mugginess, the hourly charts
 * (temperature with dew point, relative humidity) and how mugginess is rated
 */
const Humidity = () => {
    const { t } = useTranslation();
    const { humidity, dewPoint, temperature, current, outlook, now } = useHumidity();

    const dewPointSeries = useMemo(() => [
        { id: "temperature", points: temperature, colorToken: "chartTemperature", label: t("meteo.humidity.legend.temperature") },
        { id: "dewPoint", points: dewPoint, colorToken: "chartDewPoint", label: t("meteo.humidity.legend.dewPoint") },
    ], [temperature, dewPoint, t]);
    const humiditySeries = useMemo(() => [{ id: "humidity", points: humidity, colorToken: "chartHumidity" }], [humidity]);

    if (!current) {
        return (
            <UI.FallbackMessage
                header={t("meteo.humidity.title")}
                description={t("meteo.humidity.empty")}
            />
        );
    }

    const indoorTemperature = formatTemperature(INDOOR_TEMPERATURE);
    const { moderate, strong } = DEFAULT_HUMIDITY_THRESHOLDS.dewPoint;

    return (
        <UI.ScreenWrapper Component={ScrollView} showsVerticalScrollIndicator={false}>
            <UI.YStack gap="3" py="3">
                <UI.Paper gap="3">
                    <UI.YStack gap="1">
                        <UI.XStack gap="2" items="center" justify="space-between">
                            <UI.Typo.Text fontSize="2" fontWeight="600">{t("meteo.pressure.now")}</UI.Typo.Text>
                            {current.level && (
                                <UI.Typo.Text fontSize="1" fontWeight="600" color={FACTOR_LEVEL_COLORS[current.level]}>
                                    {t(`meteo.humidity.levels.${current.level}`)}
                                </UI.Typo.Text>
                            )}
                        </UI.XStack>
                        <UI.Typo.Text fontSize="8" fontWeight="700">{formatHumidity(current.humidity)}</UI.Typo.Text>
                        <UI.Typo.Text fontSize="1" opacity={0.7}>{t("meteo.humidity.relativeHumidity")}</UI.Typo.Text>
                    </UI.YStack>

                    {current.dewPoint !== null && (
                        <FactorValueRow
                            label={t("meteo.humidity.dewPoint")}
                            value={formatTemperature(current.dewPoint)}
                            level={current.level}
                        />
                    )}
                    {current.indoorHumidity !== null && (
                        <FactorValueRow
                            label={t("meteo.humidity.indoor", { temperature: indoorTemperature })}
                            detail={t("meteo.humidity.indoorHint")}
                            value={`≈ ${formatHumidity(current.indoorHumidity)}`}
                        />
                    )}
                </UI.Paper>

                <HumidityDayCard title={t("meteo.pressure.today")} day={outlook.today} />
                <HumidityDayCard title={t("meteo.pressure.tomorrow")} day={outlook.tomorrow} />

                <HourlyChart
                    title={t("meteo.humidity.chartDewPoint")}
                    hint={`${t("meteo.humidity.chartDewPointHint")} ${t("meteo.pressure.chartHint")}`}
                    series={dewPointSeries}
                    now={now.valueOf()}
                />
                <HourlyChart
                    title={t("meteo.humidity.chartHumidity")}
                    hint={t("meteo.pressure.chartHint")}
                    series={humiditySeries}
                    now={now.valueOf()}
                    yDomain={PERCENT_DOMAIN}
                />

                <UI.Paper gap="2">
                    <UI.Typo.Text fontSize="2" fontWeight="600">{t("meteo.humidity.about.title")}</UI.Typo.Text>
                    <UI.Typo.Text fontSize="1">{t("meteo.humidity.about.text")}</UI.Typo.Text>
                    <UI.Typo.Text fontSize="1">{t("meteo.humidity.about.levels", { moderate, strong })}</UI.Typo.Text>
                    <UI.Typo.Text fontSize="1">{t("meteo.humidity.about.cold")}</UI.Typo.Text>
                    <UI.Typo.Text fontSize="1">{t("meteo.humidity.about.heat")}</UI.Typo.Text>
                    <UI.Typo.Text fontSize="1">
                        {t("meteo.humidity.about.indoor", { temperature: indoorTemperature })}
                    </UI.Typo.Text>
                    <UI.Typo.Text fontSize="1" opacity={0.7}>{t("meteo.pressure.about.disclaimer")}</UI.Typo.Text>
                </UI.Paper>

                <UI.Typo.Text px="2" fontSize="1" opacity={0.5} text="center">
                    {t("meteo.humidity.source")}
                </UI.Typo.Text>
            </UI.YStack>
        </UI.ScreenWrapper>
    );
};

export default observer(Humidity);
