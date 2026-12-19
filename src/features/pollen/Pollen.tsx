import React from "react";
import { ScrollView } from "react-native";
import { View } from "tamagui";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import UI from "@shared/components/ui";
import { POLLEN_TYPES } from "@services/airQuality/types/AirQualityData";
import usePollen from "./hooks/usePollen";
import PollenDayCard from "./components/PollenDayCard";
import PollenChart from "./components/PollenChart";
import { DEFAULT_POLLEN_THRESHOLDS } from "./utils/pollen.utils";

/** Today's and tomorrow's pollen by type, hourly charts of the types in the air and how pollen is rated */
const Pollen = () => {
    const { t } = useTranslation();
    const { series, hasData, hasLoaded, activeTypes, outlook, now, isLoading, error, retry } = usePollen();

    if (!hasData) {
        if (!hasLoaded && isLoading) {
            return (
                <UI.ScreenWrapper Component={View}>
                    <UI.Loader isLoading size="large" />
                </UI.ScreenWrapper>
            );
        }
        if (!hasLoaded) {
            return (
                <UI.FallbackMessage
                    header={error ? t("meteo.errors.data.header") : t("meteo.pollen.title")}
                    description={error ? t("meteo.errors.data.description") : t("meteo.pollen.empty")}
                    actions={[{ onPress: retry, children: t("meteo.errors.data.submit") }]}
                />
            );
        }
        return (
            <UI.FallbackMessage
                header={t("meteo.pollen.title")}
                description={t("meteo.pollen.notCovered")}
            />
        );
    }

    // out of season every value is zero: nothing to rate or draw
    if (!activeTypes.length) {
        return (
            <UI.FallbackMessage
                header={t("meteo.pollen.title")}
                description={t("meteo.pollen.empty")}
            />
        );
    }

    return (
        <UI.ScreenWrapper Component={ScrollView} showsVerticalScrollIndicator={false}>
            <UI.YStack gap="$3" py="$3">
                <PollenDayCard title={t("meteo.pressure.today")} day={outlook.today} />
                <PollenDayCard title={t("meteo.pressure.tomorrow")} day={outlook.tomorrow} />

                {activeTypes.map(type => (
                    <PollenChart key={type} type={type} points={series[type]} now={now.valueOf()} />
                ))}

                <UI.Paper gap="$2">
                    <UI.Typo.Text fontSize="$4" fontWeight="600">{t("meteo.pollen.about.title")}</UI.Typo.Text>
                    <UI.Typo.Text fontSize="$2">{t("meteo.pollen.about.text")}</UI.Typo.Text>
                    <UI.YStack gap="$1">
                        {POLLEN_TYPES.map(type => (
                            <UI.XStack key={type} gap="$2">
                                <UI.Typo.Text flex={1} fontSize="$2">{t(`meteo.pollen.types.${type}`)}</UI.Typo.Text>
                                <UI.Typo.Text fontSize="$2" opacity={0.7}>
                                    {t("meteo.pollen.about.thresholds", DEFAULT_POLLEN_THRESHOLDS[type])}
                                </UI.Typo.Text>
                            </UI.XStack>
                        ))}
                    </UI.YStack>
                    <UI.Typo.Text fontSize="$2">{t("meteo.pollen.about.peak")}</UI.Typo.Text>
                    <UI.Typo.Text fontSize="$2">{t("meteo.pollen.about.weather")}</UI.Typo.Text>
                    <UI.Typo.Text fontSize="$2">{t("meteo.pollen.about.notCovered")}</UI.Typo.Text>
                    <UI.Typo.Text fontSize="$2">{t("meteo.pollen.about.limits")}</UI.Typo.Text>
                    <UI.Typo.Text fontSize="$2">{t("meteo.pollen.about.personal")}</UI.Typo.Text>
                    <UI.Typo.Text fontSize="$2" opacity={0.7}>{t("meteo.pressure.about.disclaimer")}</UI.Typo.Text>
                </UI.Paper>

                <UI.Typo.Text px="$2" fontSize="$1" opacity={0.5} text="center">
                    {t("meteo.pollen.source")}
                </UI.Typo.Text>
            </UI.YStack>
        </UI.ScreenWrapper>
    );
};

export default observer(Pollen);
