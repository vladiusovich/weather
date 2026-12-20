import React from "react";
import { useTranslation } from "react-i18next";
import { Info } from "@shared/components/icons";
import UI from "@shared/components/ui";
import { KP_LEVELS, KpLevel } from "@domain/factors/kpLevel";
import { KP_LEVEL_COLORS } from "@shared/components/weatherFactor/kpLevelColors";

/** Kp range for each level */
const KP_LEVEL_RANGES: Record<KpLevel, string> = {
    quiet: "0–2",
    unsettled: "3",
    active: "4",
    g1: "5",
    g2: "6",
    g3: "7",
    g4: "8",
    g5: "9",
};

/** Kp scale with colors and a short explanation of the index */
const KpLegend: React.FC = () => {
    const { t } = useTranslation();

    return (
        <UI.Paper gap="2-5">
            <UI.XStack gap="2" items="center">
                <Info size={16} />
                <UI.Typo.Text fontSize="2" fontWeight="600">{t("meteo.geo.legend.title")}</UI.Typo.Text>
            </UI.XStack>

            <UI.YStack gap="2">
                {KP_LEVELS.map(level => (
                    <UI.XStack key={level} gap="3" items="center">
                        <UI.View w={12} h={12} rounded={3} bg={KP_LEVEL_COLORS[level]} />
                        <UI.Typo.Text w={36} fontSize="1" fontWeight="600">{KP_LEVEL_RANGES[level]}</UI.Typo.Text>
                        <UI.Typo.Text flex={1} fontSize="1">{t(`meteo.geo.levels.${level}`)}</UI.Typo.Text>
                    </UI.XStack>
                ))}
            </UI.YStack>

            <UI.Typo.Text fontSize="1" opacity={0.7}>{t("meteo.geo.legend.about")}</UI.Typo.Text>
            <UI.Typo.Text fontSize="1" opacity={0.7}>{t("meteo.geo.legendAp")}</UI.Typo.Text>
        </UI.Paper>
    );
};

export default React.memo(KpLegend);
