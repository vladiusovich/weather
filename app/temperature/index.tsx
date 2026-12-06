import { Stack } from "expo-router";
import { useTranslation } from "react-i18next";
import Temperature from "@features/temperature/Temperature";

const TemperatureScreen = () => {
    const { t } = useTranslation();

    return (
        <>
            <Stack.Screen options={{ title: t("meteo.temperature.title") }} />
            <Temperature />
        </>
    );
};

export default TemperatureScreen;
