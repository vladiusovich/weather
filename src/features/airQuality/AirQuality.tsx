import React, { useMemo } from "react";
import { ScrollView } from "react-native";
import { View } from "tamagui";
import { observer } from "mobx-react-lite";
import { TFunction } from "i18next";
import { useTranslation } from "react-i18next";
import UI from "@shared/components/ui";
import HourlyChart, { HourlySeries } from "@shared/components/weatherFactor/HourlyChart";
import FactorValueRow from "@shared/components/weatherFactor/FactorValueRow";
import { zeroBasedDomain } from "@shared/components/weatherFactor/zeroBasedDomain";
import { AIR_POLLUTANTS, AirPollutant } from "@domain/factors/airPollutant";
import { DEFAULT_AIR_QUALITY_THRESHOLDS } from "@domain/factors/airQuality";
import useAirQuality from "./hooks/useAirQuality";
import AirQualityDayCard from "./components/AirQualityDayCard";
import {
    AirQualitySeries, CLEAN_WINDOW_HOURS, DAYTIME_HOURS, EAQI_CATEGORIES, formatAqi, formatConcentration,
} from "./utils/airQuality.utils";
import { EAQI_CATEGORY_COLORS } from "./utils/eaqiColors";

const PARTICLES: AirPollutant[] = ["pm25", "pm10"];
const GASES: AirPollutant[] = ["nitrogenDioxide", "ozone", "sulphurDioxide"];

/** Theme token of each pollutant's line */
const POLLUTANT_COLOR_TOKENS: Record<AirPollutant, string> = {
    pm25: "chartPm25",
    pm10: "chartPm10",
    nitrogenDioxide: "chartNitrogenDioxide",
    ozone: "chartOzone",
    sulphurDioxide: "chartSulphurDioxide",
};

const hourLabel = (hour: number) => `${String(hour).padStart(2, "0")}:00`;

/** One line per pollutant, in µg/m³ on a shared axis */
const toPollutantSeries = (series: AirQualitySeries, pollutants: AirPollutant[], t: TFunction): HourlySeries[] =>
    pollutants.map(p => ({
        id: p,
        points: series.concentration[p],
        colorToken: POLLUTANT_COLOR_TOKENS[p],
        label: t(`meteo.airQuality.pollutants.${p}`),
    }));

/**
 * European AQI now with advice for sensitive people, today's and tomorrow's air (worst hour, cleanest
 * daytime hours, pollutants against the WHO guidelines), hourly charts and how the air is rated
 */
const AirQuality = () => {
    const { t } = useTranslation();
    const { series, current, outlook, now, isLoading, error, retry } = useAirQuality();

    const aqiSeries = useMemo(() => [{ id: "aqi", points: series.aqi, colorToken: "chartAqi" }], [series]);
    const aqiDomain = useMemo(() => zeroBasedDomain([series.aqi], 60), [series]);
    const particleSeries = useMemo(() => toPollutantSeries(series, PARTICLES, t), [series, t]);
    const gasSeries = useMemo(() => toPollutantSeries(series, GASES, t), [series, t]);
    const particleDomain = useMemo(() => zeroBasedDomain(particleSeries.map(s => s.points), 10), [particleSeries]);
    const gasDomain = useMemo(() => zeroBasedDomain(gasSeries.map(s => s.points), 10), [gasSeries]);

    if (!current) {
        if (isLoading) {
            return (
                <UI.ScreenWrapper Component={View}>
                    <UI.Loader isLoading size="large" />
                </UI.ScreenWrapper>
            );
        }
        return (
            <UI.FallbackMessage
                header={error ? t("meteo.errors.data.header") : t("meteo.airQuality.title")}
                description={error ? t("meteo.errors.data.description") : t("meteo.airQuality.empty")}
                actions={[{ onPress: retry, children: t("meteo.errors.data.submit") }]}
            />
        );
    }

    const { moderate, strong } = DEFAULT_AIR_QUALITY_THRESHOLDS.aqi;

    return (
        <UI.ScreenWrapper Component={ScrollView} showsVerticalScrollIndicator={false}>
            <UI.YStack gap="3" py="3">
                <UI.Paper gap="3">
                    <UI.YStack gap="1">
                        <UI.XStack gap="2" items="center" justify="space-between">
                            <UI.Typo.Text fontSize="2" fontWeight="600">{t("meteo.pressure.now")}</UI.Typo.Text>
                            <UI.Typo.Text fontSize="1" fontWeight="600" color={EAQI_CATEGORY_COLORS[current.category]}>
                                {t(`meteo.airQuality.categories.${current.category}`)}
                            </UI.Typo.Text>
                        </UI.XStack>
                        <UI.Typo.Text fontSize="8" fontWeight="700" color={EAQI_CATEGORY_COLORS[current.category]}>
                            {formatAqi(current.aqi)}
                        </UI.Typo.Text>
                        <UI.Typo.Text fontSize="1" opacity={0.7}>{t("meteo.airQuality.index")}</UI.Typo.Text>
                    </UI.YStack>

                    <UI.YStack gap="1">
                        <UI.Typo.Text fontSize="1" opacity={0.7}>{t("meteo.airQuality.adviceFor")}</UI.Typo.Text>
                        <UI.Typo.Text fontSize="1">{t(`meteo.airQuality.advice.${current.category}`)}</UI.Typo.Text>
                    </UI.YStack>

                    {current.dominant && (
                        <FactorValueRow
                            label={t("meteo.airQuality.mainPollutant")}
                            value={t(`meteo.airQuality.pollutants.${current.dominant}`)}
                        />
                    )}
                    {AIR_POLLUTANTS.map((p) => {
                        const value = current.concentration[p];
                        return value === null ? null : (
                            <FactorValueRow
                                key={p}
                                label={t(`meteo.airQuality.pollutantNames.${p}`)}
                                value={`${formatConcentration(value)} ${t("meteo.airQuality.unit")}`}
                            />
                        );
                    })}
                </UI.Paper>

                <AirQualityDayCard title={t("meteo.pressure.today")} day={outlook.today} />
                <AirQualityDayCard title={t("meteo.pressure.tomorrow")} day={outlook.tomorrow} />

                <HourlyChart
                    title={t("meteo.airQuality.chartAqi")}
                    hint={`${t("meteo.airQuality.chartAqiHint")} ${t("meteo.pressure.chartHint")}`}
                    series={aqiSeries}
                    now={now.valueOf()}
                    yDomain={aqiDomain}
                />
                <HourlyChart
                    title={t("meteo.airQuality.chartParticles")}
                    hint={t("meteo.airQuality.chartParticlesHint")}
                    series={particleSeries}
                    now={now.valueOf()}
                    yDomain={particleDomain}
                />
                <HourlyChart
                    title={t("meteo.airQuality.chartGases")}
                    hint={t("meteo.airQuality.chartGasesHint")}
                    series={gasSeries}
                    now={now.valueOf()}
                    yDomain={gasDomain}
                />

                <UI.Paper gap="2">
                    <UI.Typo.Text fontSize="2" fontWeight="600">{t("meteo.airQuality.about.title")}</UI.Typo.Text>
                    <UI.Typo.Text fontSize="1">{t("meteo.airQuality.about.text")}</UI.Typo.Text>
                    <UI.YStack gap="1">
                        {EAQI_CATEGORIES.map((band, i) => {
                            const next = EAQI_CATEGORIES[i + 1];
                            return (
                                <UI.XStack key={band.category} gap="2" items="center">
                                    <UI.View w="2" h="2" rounded="10" bg={EAQI_CATEGORY_COLORS[band.category]} />
                                    <UI.Typo.Text flex={1} fontSize="1">{t(`meteo.airQuality.categories.${band.category}`)}</UI.Typo.Text>
                                    <UI.Typo.Text fontSize="1" opacity={0.7}>
                                        {next
                                            ? t("meteo.pressure.range", { from: band.from, to: next.from })
                                            : t("meteo.airQuality.above", { value: band.from })}
                                    </UI.Typo.Text>
                                </UI.XStack>
                            );
                        })}
                    </UI.YStack>
                    <UI.Typo.Text fontSize="1">{t("meteo.airQuality.about.levels", { moderate, strong })}</UI.Typo.Text>
                    <UI.Typo.Text fontSize="1">{t("meteo.airQuality.about.who")}</UI.Typo.Text>
                    <UI.Typo.Text fontSize="1">
                        {t("meteo.airQuality.about.cleanest", {
                            hours: CLEAN_WINDOW_HOURS,
                            from: hourLabel(DAYTIME_HOURS.from),
                            to: hourLabel(DAYTIME_HOURS.to),
                        })}
                    </UI.Typo.Text>
                    <UI.Typo.Text fontSize="1">{t("meteo.airQuality.about.limits")}</UI.Typo.Text>
                    <UI.Typo.Text fontSize="1">{t("meteo.airQuality.about.notCovered")}</UI.Typo.Text>
                    <UI.Typo.Text fontSize="1" opacity={0.7}>{t("meteo.airQuality.about.plan")}</UI.Typo.Text>
                    <UI.Typo.Text fontSize="1" opacity={0.7}>{t("meteo.pressure.about.disclaimer")}</UI.Typo.Text>
                </UI.Paper>

                <UI.Typo.Text px="2" fontSize="1" opacity={0.5} text="center">
                    {t("meteo.airQuality.source")}
                </UI.Typo.Text>
            </UI.YStack>
        </UI.ScreenWrapper>
    );
};

export default observer(AirQuality);
