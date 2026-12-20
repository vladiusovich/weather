import React from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { RefreshControl, ScrollView } from "react-native";
import { View } from "tamagui";
import useAppContext from "@hooks/useAppContext";
import UI from "@shared/components/ui";
import AccessDenied from "@shared/components/accessDenied/AccessDenied";
import LocationStatus from "./components/locationStatus/LocationStatus";
import CurrentWeatherStatus from "./components/commonWeatherStatus/CommonWeatherStatus";
import KIndexCard from "./components/commonWeatherStatus/KIndexCard/KIndexCard";
import SolarTransitionCard from "./components/commonWeatherStatus/solarTransitionCard/SolarTransitionCard";
import HourlyForecast from "./components/hourlyForecast/HourlyForecast";
import DailyForecast from "./components/dailyForecast/DailyForecast";
import StaleForecastNotice from "./components/staleForecastNotice/StaleForecastNotice";
import WeatherLoadCard from "@features/weatherLoad/components/WeatherLoadCard";
import PressureCard from "@features/pressure/components/PressureCard";
import TemperatureCard from "@features/temperature/components/TemperatureCard";
import HumidityCard from "@features/humidity/components/HumidityCard";
import WindCard from "@features/wind/components/WindCard";
import AirQualityCard from "@features/airQuality/components/AirQualityCard";
import PollenCard from "@features/pollen/components/PollenCard";
import { useWeatherData } from "./hooks/useWeatherData";
import { useCurrentLocation } from "./hooks/useCurrentLocation";

const Weather = () => {
    const { t } = useTranslation();
    const { appStore } = useAppContext();
    const location = useCurrentLocation();
    const weather = useWeatherData(appStore.weather.weatherSettings.currentLocation);

    if (location.status === "denied") {
        return <AccessDenied permission="geolocation" />;
    }

    if (location.status === "error") {
        return (
            <UI.FallbackMessage
                header={t("meteo.errors.location.header")}
                description={t(`meteo.errors.location.${location.errorReason ?? "unknown"}`)}
                actions={[{
                    onPress: location.retry,
                    children: t("meteo.errors.location.submit"),
                }]}
            />
        );
    }

    if (location.status === "loading" || weather.status === "loading") {
        return (
            <UI.ScreenWrapper Component={View}>
                <UI.Loader isLoading size="large" />
            </UI.ScreenWrapper>
        );
    }

    if (weather.status === "error") {
        return (
            <UI.FallbackMessage
                header={t("meteo.errors.data.header")}
                description={t("meteo.errors.data.description")}
                actions={[{
                    onPress: weather.handleRefresh,
                    children: t("meteo.errors.data.submit"),
                    loading: weather.refreshing,
                    disabled: weather.refreshing,
                }]}
            />
        );
    }

    return (
        <UI.ScreenWrapper
            Component={ScrollView}
            showsVerticalScrollIndicator={false}
            refreshControl={
                <RefreshControl
                    refreshing={weather.refreshing}
                    onRefresh={weather.handleRefresh}
                />
            }
        >
            <UI.YStack gap="3">
                <StaleForecastNotice />
                <LocationStatus />
                <WeatherLoadCard />
                <CurrentWeatherStatus />
                <UI.XStack gap="2" items="stretch">
                    <KIndexCard />
                    <SolarTransitionCard />
                </UI.XStack>
                <PressureCard />
                <TemperatureCard />
                <HumidityCard />
                <WindCard />
                <AirQualityCard />
                <PollenCard />
                <HourlyForecast />
                <DailyForecast />
            </UI.YStack>
        </UI.ScreenWrapper>
    );
};

export default observer(Weather);
