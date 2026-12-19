import React from "react";
import { observer } from "mobx-react-lite";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Magnet } from "@shared/components/icons";
import useAppContext from "@hooks/useAppContext";
import { useNow } from "@hooks/useNow";
import Format from "@shared/components/format";
import { getKpLevel, KP_LEVEL_COLORS } from "@utils/kp.helper";
import { findCurrentPoint } from "@features/geoMagnetic/utils/geoMagnetic.helpers";
import StatTile from "../statTile/StatTile";

/**
 * 🧲 3+ Kp
 * Opens the detailed "Geomagnetic activity" screen on press.
 * Real-time Kp from NOAA; hidden while there is no data.
 */
const KIndexCard: React.FC = () => {
    const { t } = useTranslation();
    const router = useRouter();
    const now = useNow(60_000);
    const { appStore } = useAppContext();
    const { spaceWeatherStore } = appStore.weather;

    const value = findCurrentPoint(spaceWeatherStore.kp, now.valueOf())?.kp;

    if (value == null) {
        return null;
    }

    return (
        <StatTile
            icon={<Magnet size={22} strokeWidth={1.5} color={KP_LEVEL_COLORS[getKpLevel(value)]} />}
            label={t("meteo.glossary.kp_index")}
            onPress={() => router.push("/geoMagnetic")}
        >
            <Format.KIndex value={value} fontSize="$7" fontWeight="600" />
        </StatTile>
    );
};

export default observer(KIndexCard);
