import { Stack } from "expo-router";
import { useTranslation } from "react-i18next";
import WeatherLoad from "@features/weatherLoad/WeatherLoad";

const WeatherLoadScreen = () => {
    const { t } = useTranslation();

    return (
        <>
            <Stack.Screen options={{ title: t("meteo.weatherLoad.title") }} />
            <WeatherLoad />
        </>
    );
};

export default WeatherLoadScreen;
