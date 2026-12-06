import { Stack } from "expo-router";
import { useTranslation } from "react-i18next";
import Pollen from "@features/pollen/Pollen";

const PollenScreen = () => {
    const { t } = useTranslation();

    return (
        <>
            <Stack.Screen options={{ title: t("meteo.pollen.title") }} />
            <Pollen />
        </>
    );
};

export default PollenScreen;
