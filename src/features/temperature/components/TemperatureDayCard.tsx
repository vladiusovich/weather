import React from "react";
import { useTranslation } from "react-i18next";
import UI from "@shared/components/ui";
import { formatTemperature, formatTemperatureDelta } from "@utils/temperature.helper";
import { DayTemperature } from "../utils/temperature.utils";
import { RangeSummary } from "@utils/hourlySeries.helper";
import { FACTOR_LEVEL_COLORS } from "@shared/components/weatherFactor/levelColors";
import useTemperatureLevelLabel from "../hooks/useTemperatureLevelLabel";
import FactorValueRow from "@shared/components/weatherFactor/FactorValueRow";

type Props = {
    title: string;
    previousTitle: string;
    day: DayTemperature;
};

const range = (s: RangeSummary) => `${formatTemperature(s.min)} … ${formatTemperature(s.max)}`;

/**
 * Tomorrow                        Noticeable cooling
 * Day mean                                      −4.2°
 * −7° … −1°
 * Today's mean                                  +2.2°
 * Change of the mean                            −6.4°
 */
const TemperatureDayCard: React.FC<Props> = ({ title, previousTitle, day }) => {
    const { t } = useTranslation();
    const levelLabel = useTemperatureLevelLabel()(day);
    const { summary, previous, delta } = day;

    return (
        <UI.Paper gap="$3">
            <UI.XStack gap="$2" items="center" justify="space-between">
                <UI.Typo.Text fontSize="$4" fontWeight="600">{title}</UI.Typo.Text>
                {day.level && levelLabel && (
                    <UI.Typo.Text fontSize="$3" fontWeight="600" color={FACTOR_LEVEL_COLORS[day.level]}>
                        {levelLabel}
                    </UI.Typo.Text>
                )}
            </UI.XStack>

            <FactorValueRow
                label={t("meteo.temperature.dayMean")}
                detail={summary ? range(summary) : undefined}
                value={summary ? formatTemperatureDelta(summary.mean) : "—"}
            />
            <FactorValueRow
                label={previousTitle}
                detail={previous ? range(previous) : undefined}
                value={previous ? formatTemperatureDelta(previous.mean) : "—"}
            />
            <FactorValueRow
                label={t("meteo.temperature.change")}
                value={delta !== null ? formatTemperatureDelta(delta) : "—"}
                level={day.level}
            />
        </UI.Paper>
    );
};

export default TemperatureDayCard;
