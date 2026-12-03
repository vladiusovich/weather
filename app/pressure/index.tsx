import { Stack } from "expo-router";
import { useTranslation } from "react-i18next";
import Pressure from "@features/weatherFactors/Pressure";

const PressureScreen = () => {
    const { t } = useTranslation();

    return (
        <>
            <Stack.Screen options={{ title: t("meteo.pressure.title") }} />
            <Pressure />
        </>
    );
};

export default PressureScreen;
