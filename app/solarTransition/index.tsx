import { Stack } from "expo-router";
import { useTranslation } from "react-i18next";
import SolarTransition from "src/features/solarTransition/SolarTransition";

const SolarTransitionScreen = () => {
    const { t } = useTranslation();

    return (
        <>
            <Stack.Screen options={{ title: t("meteo.solar.title") }} />
            <SolarTransition />
        </>
    );
};

export default SolarTransitionScreen;
