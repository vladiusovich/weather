import React from "react";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { TriangleAlert } from "@shared/components/icons";
import UI from "@shared/components/ui";
import { GeoMagneticAlert } from "@services/spaceWeather/types/GeoMagneticAlert";
import { KpLevel } from "@domain/factors/kpLevel";
import { KP_LEVEL_COLORS } from "@shared/components/weatherFactor/kpLevelColors";

type Props = { alert?: GeoMagneticAlert };

/**
 * ⚠ Geomagnetic storm G1 (minor) expected
 *   WATCH: Geomagnetic Storm Category G1 Predicted
 *   NOAA, 02.12 17:03
 */
const StormAlertBanner: React.FC<Props> = ({ alert }) => {
    const { t } = useTranslation();

    if (!alert || alert.stormLevel === 0 || alert.kind === "cancel" || alert.kind === "summary") {
        return null;
    }

    const color = KP_LEVEL_COLORS[`g${alert.stormLevel}` as KpLevel];

    return (
        <UI.Paper borderLeftWidth={4} borderLeftColor={color} gap="1-5">
            <UI.XStack gap="2" items="center">
                <TriangleAlert size={18} color={color} />
                <UI.Typo.Text flex={1} fontSize="2" fontWeight="600">
                    {t(`meteo.geo.alert.${alert.kind}`, { level: t(`meteo.geo.gScale.${alert.stormLevel}`) })}
                </UI.Typo.Text>
            </UI.XStack>
            {/* original NOAA headline, kept for transparency */}
            <UI.Typo.Text fontSize="1" opacity={0.7}>{alert.title}</UI.Typo.Text>
            <UI.Typo.Text fontSize="1" opacity={0.5}>
                {t("meteo.geo.alert.issued", { date: dayjs(alert.issuedAt).format("DD.MM HH:mm") })}
            </UI.Typo.Text>
        </UI.Paper>
    );
};

export default StormAlertBanner;
