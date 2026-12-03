import { Stack } from "expo-router";
import { useTranslation } from "react-i18next";
import GeoMagnetic from "@features/geoMagnetic/GeoMagnetic";

const GeoMagneticScreen = () => {
    const { t } = useTranslation();

    return (
        <>
            <Stack.Screen options={{ title: t("meteo.geo.title") }} />
            <GeoMagnetic />
        </>
    );
};

export default GeoMagneticScreen;
