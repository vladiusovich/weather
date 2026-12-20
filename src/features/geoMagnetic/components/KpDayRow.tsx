import React from "react";
import { useTranslation } from "react-i18next";
import UI from "@shared/components/ui";
import { KpForecastPoint } from "@domain/factors/kpForecast";
import { getKpLevel } from "@domain/factors/kpLevel";
import { KP_LEVEL_COLORS } from "@shared/components/weatherFactor/kpLevelColors";
import { formatKp } from "@utils/kp.helper";
import { getDayOfWeek } from "@utils/datetime.helper";
import { getApLevel } from "../utils/ap.utils";
import { KpDay } from "../utils/geoMagnetic.helpers";

type Props = {
    day: KpDay;
    /** The slot to outline as "now" */
    current?: KpForecastPoint;
};

export const CHART_HEIGHT = 48;
export const LABEL_WIDTH = 44;
export const MAX_WIDTH = 40;
const BAR_GAP = 3;
const MAX_KP = 9;
/** Storm threshold line: Kp 5− (4.67) already counts as G1 */
const STORM_KP = 14 / 3;

const Bar: React.FC<{ point: KpForecastPoint | null; isCurrent: boolean }> = ({ point, isCurrent }) => {
    if (!point) {
        return <UI.View flex={1} />;
    }

    return (
        <UI.View
            flex={1}
            h={Math.max(3, (point.kp / MAX_KP) * CHART_HEIGHT)}
            rounded={3}
            bg={KP_LEVEL_COLORS[getKpLevel(point.kp)]}
            // forecast is translucent, measured data is solid
            opacity={point.status === "predicted" ? 0.45 : 1}
            borderWidth={isCurrent ? 1.5 : 0}
            borderColor="color"
        />
    );
};

/**
 * Mon ▁▂▁▃▅▃▂▁  4−
 * 02.12        Ap 22
 */
const KpDayRow: React.FC<Props> = ({ day, current }) => {
    const { t } = useTranslation();
    const dow = getDayOfWeek(day.key);

    return (
        <UI.XStack
            gap="3"
            items="center"
            px="3"
            py="2"
            rounded={16}
            bg={day.isToday ? "surfaceNested" : "transparent"}
        >
            <UI.YStack w={LABEL_WIDTH}>
                <UI.Typo.Text fontSize="2" fontWeight="600">
                    {dow ? t(`meteo.daysOfWeekShort.${dow}`) : ""}
                </UI.Typo.Text>
                <UI.Typo.Text fontSize="1" opacity={0.6}>{day.date.format("DD.MM")}</UI.Typo.Text>
            </UI.YStack>

            <UI.View flex={1} h={CHART_HEIGHT} justify="flex-end">
                <UI.View
                    position="absolute"
                    l={0}
                    r={0}
                    b={(STORM_KP / MAX_KP) * CHART_HEIGHT}
                    h={1}
                    bg={KP_LEVEL_COLORS.g1}
                    opacity={0.35}
                />
                <UI.XStack gap={BAR_GAP} items="flex-end" h={CHART_HEIGHT}>
                    {day.slots.map((point, i) => (
                        <Bar key={i} point={point} isCurrent={!!point && point.time === current?.time} />
                    ))}
                </UI.XStack>
            </UI.View>

            <UI.YStack w={MAX_WIDTH} items="flex-end">
                <UI.Typo.Text fontSize="2" fontWeight="600" color={KP_LEVEL_COLORS[getKpLevel(day.maxKp)]}>
                    {formatKp(day.maxKp)}
                </UI.Typo.Text>
                {/* "≈" while the day is incomplete or partly a forecast */}
                <UI.Typo.Text fontSize="1" color={KP_LEVEL_COLORS[getApLevel(day.ap)]}>
                    {day.apIsFinal ? "" : "≈"}Ap {day.ap}
                </UI.Typo.Text>
            </UI.YStack>
        </UI.XStack>
    );
};

export default React.memo(KpDayRow);
