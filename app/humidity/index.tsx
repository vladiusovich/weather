import { Stack } from "expo-router";
import { useTranslation } from "react-i18next";
import Humidity from "@features/humidity/Humidity";

const HumidityScreen = () => {
    const { t } = useTranslation();

    return (
        <>
            <Stack.Screen options={{ title: t("meteo.humidity.title") }} />
            <Humidity />
        </>
    );
};

export default HumidityScreen;
