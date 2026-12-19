import React from "react";
import { useTranslation } from "react-i18next";
import { Info } from "@shared/components/icons";
import UI from "@shared/components/ui";
import { KP_LEVEL_COLORS, KP_LEVEL_RANGES, KP_LEVELS } from "@utils/kp.helper";

/** Kp scale with colors and a short explanation of the index */
const KpLegend: React.FC = () => {
    const { t } = useTranslation();

    return (
        <UI.Paper gap="$2.5">
            <UI.XStack gap="$2" items="center">
                <Info size={16} />
                <UI.Typo.Text fontSize="$4" fontWeight="600">{t("meteo.geo.legend.title")}</UI.Typo.Text>
            </UI.XStack>

            <UI.YStack gap="$2">
                {KP_LEVELS.map(level => (
                    <UI.XStack key={level} gap="$3" items="center">
                        <UI.View width={12} height={12} rounded={3} bg={KP_LEVEL_COLORS[level]} />
                        <UI.Typo.Text width={36} fontSize="$3" fontWeight="600">{KP_LEVEL_RANGES[level]}</UI.Typo.Text>
                        <UI.Typo.Text flex={1} fontSize="$3">{t(`meteo.geo.levels.${level}`)}</UI.Typo.Text>
                    </UI.XStack>
                ))}
            </UI.YStack>

            <UI.Typo.Text fontSize="$2" opacity={0.7}>{t("meteo.geo.legend.about")}</UI.Typo.Text>
            <UI.Typo.Text fontSize="$2" opacity={0.7}>{t("meteo.geo.legendAp")}</UI.Typo.Text>
        </UI.Paper>
    );
};

export default React.memo(KpLegend);
