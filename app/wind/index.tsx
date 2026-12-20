import { Stack } from "expo-router";
import { useTranslation } from "react-i18next";
import Wind from "@features/wind/Wind";

const WindScreen = () => {
    const { t } = useTranslation();

    return (
        <>
            <Stack.Screen options={{ title: t("meteo.wind.title") }} />
            <Wind />
        </>
    );
};

export default WindScreen;
