import { Stack } from "expo-router";
import { useTranslation } from "react-i18next";
import AirQuality from "@features/airQuality/AirQuality";

const AirQualityScreen = () => {
    const { t } = useTranslation();

    return (
        <>
            <Stack.Screen options={{ title: t("meteo.airQuality.title") }} />
            <AirQuality />
        </>
    );
};

export default AirQualityScreen;
