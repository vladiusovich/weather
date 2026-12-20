import React from "react";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import UI from "@shared/components/ui";
import { KpForecastPoint } from "@domain/factors/kpForecast";
import { getKpLevel } from "@domain/factors/kpLevel";
import { KP_LEVEL_COLORS } from "@shared/components/weatherFactor/kpLevelColors";
import { formatKp } from "@utils/kp.helper";
import { getDayOfWeek, TIME_FORMAT } from "@utils/datetime.helper";

type Props = {
    current?: KpForecastPoint;
    /** Highest Kp of the remaining forecast */
    peak?: KpForecastPoint;
};

/**
 * Now
 * 3+   Unsettled
 *      estimate · 12:00–15:00
 * ─────────────────────────
 * Forecast peak: 5− G1, Thu 18:00
 */
const CurrentKpCard: React.FC<Props> = ({ current, peak }) => {
    const { t } = useTranslation();

    if (!current) {
        return null;
    }

    const level = getKpLevel(current.kp);
    const start = dayjs(current.time);
    const peakTime = peak ? dayjs(peak.time) : null;
    const peakDow = peakTime ? getDayOfWeek(peakTime.format("YYYY-MM-DD")) : null;

    return (
        <UI.Paper gap="3">
            <UI.Typo.Text fontSize="2" fontWeight="600">{t("meteo.geo.now")}</UI.Typo.Text>

            <UI.XStack gap="4" items="center">
                <UI.XStack gap="1" items="baseline">
                    <UI.Typo.Text fontSize="8" fontWeight="700" color={KP_LEVEL_COLORS[level]}>
                        {formatKp(current.kp)}
                    </UI.Typo.Text>
                    <UI.Typo.Text fontSize="1" opacity={0.7}>Kp</UI.Typo.Text>
                </UI.XStack>

                <UI.YStack flex={1} gap="1">
                    <UI.Typo.Text fontSize="4" fontWeight="600">{t(`meteo.geo.levels.${level}`)}</UI.Typo.Text>
                    <UI.Typo.Text fontSize="1" opacity={0.7}>
                        {t(`meteo.geo.status.${current.status}`)}
                        {" · "}
                        {start.format(TIME_FORMAT)}–{start.add(3, "hour").format(TIME_FORMAT)}
                    </UI.Typo.Text>
                </UI.YStack>
            </UI.XStack>

            {peak && peakTime && (
                <>
                    <UI.Separator />
                    {peak.kp > current.kp && getKpLevel(peak.kp) !== level ? (
                        <UI.XStack gap="2" items="center" flexWrap="wrap">
                            <UI.Typo.Text fontSize="1" opacity={0.7}>{t("meteo.geo.peak")}</UI.Typo.Text>
                            <UI.Typo.Text fontSize="1" fontWeight="600" color={KP_LEVEL_COLORS[getKpLevel(peak.kp)]}>
                                {formatKp(peak.kp)} · {t(`meteo.geo.levels.${getKpLevel(peak.kp)}`)}
                            </UI.Typo.Text>
                            <UI.Typo.Text fontSize="1" opacity={0.7}>
                                {peakDow ? t(`meteo.daysOfWeekShort.${peakDow}`) : ""} {peakTime.format(TIME_FORMAT)}
                            </UI.Typo.Text>
                        </UI.XStack>
                    ) : (
                        <UI.Typo.Text fontSize="1" opacity={0.7}>
                            {peak.stormLevel > 0 ? t("meteo.geo.stormContinues") : t("meteo.geo.noWorsening")}
                        </UI.Typo.Text>
                    )}
                </>
            )}
        </UI.Paper>
    );
};

export default CurrentKpCard;
