import React from "react";
import { ScrollView, View } from "react-native";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import UI from "@shared/components/ui";
import DayLoadCard from "./components/DayLoadCard";
import DaysOverview from "./components/DaysOverview";
import useDayTitle from "./hooks/useDayTitle";
import useWeatherLoad from "./hooks/useWeatherLoad";

/** Weather load of today and the next days: an overview, then every day with its factors, and how it is rated */
const WeatherLoad = () => {
    const { t } = useTranslation();
    const { days, hasData, isLoading } = useWeatherLoad();
    const getDayTitle = useDayTitle();

    if (isLoading) {
        return (
            <UI.ScreenWrapper Component={View}>
                <UI.Loader isLoading size="large" />
            </UI.ScreenWrapper>
        );
    }

    if (!hasData) {
        return (
            <UI.FallbackMessage
                header={t("meteo.weatherLoad.title")}
                description={t("meteo.weatherLoad.empty")}
            />
        );
    }

    return (
        <UI.ScreenWrapper Component={ScrollView} showsVerticalScrollIndicator={false}>
            <UI.YStack gap="3" py="3">
                <DaysOverview days={days} />

                {days.map((load, i) => (
                    <DayLoadCard key={load.day} title={getDayTitle(load.day, i)} load={load} />
                ))}

                <UI.Paper gap="2">
                    <UI.Typo.Text fontSize="2" fontWeight="600">{t("meteo.weatherLoad.about.title")}</UI.Typo.Text>
                    <UI.Typo.Text fontSize="1">{t("meteo.weatherLoad.about.text")}</UI.Typo.Text>
                    <UI.Typo.Text fontSize="1" opacity={0.7}>{t("meteo.weatherLoad.about.disclaimer")}</UI.Typo.Text>
                </UI.Paper>
            </UI.YStack>
        </UI.ScreenWrapper>
    );
};

export default observer(WeatherLoad);
