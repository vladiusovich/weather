import React from "react";
import { Href, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { RatedFactor } from "@domain/factors/dayIndex";
import { FactorLevel } from "@domain/factors/level";
import { ChevronRight } from "@shared/components/icons";
import UI from "@shared/components/ui";
import { FACTOR_LEVEL_COLORS } from "@shared/components/weatherFactor/levelColors";
import { capitalizeFirst } from "../utils/weatherLoad.utils";

const FACTOR_SCREENS: Record<RatedFactor, Href> = {
    pressure: "/pressure",
    temperature: "/temperature",
    humidity: "/humidity",
    geoMagnetic: "/geoMagnetic",
    airQuality: "/airQuality",
    pollen: "/pollen",
};

type Props = {
    factor: RatedFactor;
    level: FactorLevel | null;
    detail: string | null;
};

/**
 * One factor of a day; opens the factor's screen on press.
 * ● Pressure                      ›
 *   −6.2 mm Hg in 24 h
 */
const FactorRow: React.FC<Props> = ({ factor, level, detail }) => {
    const { t } = useTranslation();
    const router = useRouter();

    return (
        <UI.XStack
            gap="3"
            py="2"
            items="center"
            opacity="1 press:0.6"
            onPress={() => router.push(FACTOR_SCREENS[factor])}
            accessibilityRole="button"
        >
            <UI.View w="2-5" h="2-5" rounded="10" bg={level ? FACTOR_LEVEL_COLORS[level] : "surfaceHighlight"} />
            <UI.YStack flex={1}>
                <UI.Typo.Text fontSize="2" fontWeight={level && level !== "calm" ? "600" : "400"}>
                    {capitalizeFirst(t(`meteo.weatherLoad.factors.${factor}`))}
                </UI.Typo.Text>
                <UI.Typo.Text fontSize="1" opacity={0.7}>{detail ?? t("meteo.pressure.noData")}</UI.Typo.Text>
            </UI.YStack>
            <ChevronRight size={16} style={{ opacity: 0.5 }} />
        </UI.XStack>
    );
};

export default FactorRow;
