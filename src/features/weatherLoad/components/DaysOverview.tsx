import React from "react";
import { useTranslation } from "react-i18next";
import UI from "@shared/components/ui";
import { FACTOR_LEVEL_COLORS } from "@shared/components/weatherFactor/levelColors";
import useDayTitle from "../hooks/useDayTitle";
import { DayLoad } from "../utils/weatherLoad.utils";
import LevelMeter from "./LevelMeter";

type Props = {
    /** Today first */
    days: DayLoad[];
};

/**
 * The days side by side:
 * Today        Tomorrow     Tuesday
 * ▬▬ ▬▬ ──     ▬▬ ▬▬ ▬▬     ▬▬ ── ──
 * Moderate     High         Low
 */
const DaysOverview: React.FC<Props> = ({ days }) => {
    const { t } = useTranslation();
    const getDayTitle = useDayTitle();

    return (
        <UI.Paper gap="3">
            <UI.Typo.Text fontSize="2" fontWeight="600">{t("meteo.weatherLoad.overview")}</UI.Typo.Text>
            <UI.XStack gap="4">
                {days.map(({ day, index: { level } }, i) => (
                    <UI.YStack key={day} flex={1} gap="2">
                        <UI.Typo.Text fontSize="1" opacity={0.7} numberOfLines={1}>{getDayTitle(day, i)}</UI.Typo.Text>
                        <LevelMeter level={level} />
                        <UI.Typo.Text
                            fontSize="1"
                            fontWeight="600"
                            numberOfLines={1}
                            color={level ? FACTOR_LEVEL_COLORS[level] : "textMuted"}
                        >
                            {level ? t(`meteo.weatherLoad.levels.${level}`) : "—"}
                        </UI.Typo.Text>
                    </UI.YStack>
                ))}
            </UI.XStack>
        </UI.Paper>
    );
};

export default DaysOverview;
