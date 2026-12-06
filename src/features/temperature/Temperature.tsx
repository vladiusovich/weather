import React, { useMemo } from "react";
import { ScrollView } from "react-native";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import UI from "@shared/components/ui";
import useTemperature from "./hooks/useTemperature";
import HourlyChart from "@shared/components/weatherFactor/HourlyChart";
import TemperatureDayCard from "./components/TemperatureDayCard";
import { formatTemperature } from "@utils/temperature.helper";
import { DEFAULT_TEMPERATURE_THRESHOLDS } from "./utils/temperature.utils";

/** Temperature now, today's and tomorrow's change against the previous day, hourly chart and how changes are rated */
const Temperature = () => {
    const { t } = useTranslation();
    const { points, current, outlook, now } = useTemperature();
    const series = useMemo(() => [{ id: "temperature", points, colorToken: "chartTemperature" }], [points]);

    if (!current) {
        return (
            <UI.FallbackMessage
                header={t("meteo.temperature.title")}
                description={t("meteo.temperature.empty")}
            />
        );
    }

    return (
        <UI.ScreenWrapper Component={ScrollView} showsVerticalScrollIndicator={false}>
            <UI.YStack gap="$3" py="$3">
                <UI.Paper gap="$1">
                    <UI.Typo.Text fontSize="$4" fontWeight="600">{t("meteo.pressure.now")}</UI.Typo.Text>
                    <UI.Typo.Text fontSize="$10" fontWeight="700">{formatTemperature(current.value)}</UI.Typo.Text>
                </UI.Paper>

                <TemperatureDayCard
                    title={t("meteo.pressure.today")}
                    previousTitle={t("meteo.temperature.yesterdayMean")}
                    day={outlook.today}
                />
                <TemperatureDayCard
                    title={t("meteo.pressure.tomorrow")}
                    previousTitle={t("meteo.temperature.todayMean")}
                    day={outlook.tomorrow}
                />

                <HourlyChart
                    title={t("meteo.temperature.chart")}
                    hint={t("meteo.pressure.chartHint")}
                    series={series}
                    now={now.valueOf()}
                />

                <UI.Paper gap="$2">
                    <UI.Typo.Text fontSize="$4" fontWeight="600">{t("meteo.temperature.about.title")}</UI.Typo.Text>
                    <UI.Typo.Text fontSize="$2">{t("meteo.temperature.about.text")}</UI.Typo.Text>
                    <UI.Typo.Text fontSize="$2">
                        {t("meteo.temperature.about.levels", DEFAULT_TEMPERATURE_THRESHOLDS.dayMeanChange)}
                    </UI.Typo.Text>
                    <UI.Typo.Text fontSize="$2" opacity={0.7}>{t("meteo.pressure.about.disclaimer")}</UI.Typo.Text>
                </UI.Paper>

                <UI.Typo.Text px="$2" fontSize="$1" opacity={0.5} text="center">
                    {t("meteo.temperature.source")}
                </UI.Typo.Text>
            </UI.YStack>
        </UI.ScreenWrapper>
    );
};

export default observer(Temperature);
