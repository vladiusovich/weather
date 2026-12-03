import React from "react";
import { useTranslation } from "react-i18next";
import UI from "@shared/components/ui";
import { getDayOfWeek, TIME_FORMAT } from "@utils/datetime.helper";
import { dayFraction, formatDelta, formatDuration, SolarDay } from "../utils/solar.helpers";

type Props = { day: SolarDay };

const BAR_HEIGHT = 8;
const SUN_COLOR = "#FDB813";

/**
 * One day: weekday | sunrise ─[daylight bar within 24h]─ sunset
 *                          duration · delta
 */
const SolarDayRow: React.FC<Props> = ({ day }) => {
    const { t } = useTranslation();

    const dow = getDayOfWeek(day.sunrise.format("YYYY-MM-DD"));
    const start = dayFraction(day.sunrise);
    const end = dayFraction(day.sunset);

    return (
        <UI.XStack
            gap="$3"
            items="center"
            px="$3"
            py="$2.5"
            rounded={16}
            bg={day.isToday ? "$background08" : "transparent"}
        >
            <UI.YStack width={44}>
                <UI.Typo.Text fontSize="$4" fontWeight="600">
                    {dow ? t(`meteo.daysOfWeekShort.${dow}`) : ""}
                </UI.Typo.Text>
                <UI.Typo.Text fontSize="$1" opacity={0.6}>{day.sunrise.format("DD.MM")}</UI.Typo.Text>
            </UI.YStack>

            <UI.YStack flex={1} gap="$1.5">
                <UI.XStack justify="space-between">
                    <UI.Typo.Text fontSize="$3" fontWeight="500">{day.sunrise.format(TIME_FORMAT)}</UI.Typo.Text>
                    <UI.Typo.Text fontSize="$3" fontWeight="500">{day.sunset.format(TIME_FORMAT)}</UI.Typo.Text>
                </UI.XStack>

                {/* 24h track with the daylight segment */}
                <UI.View height={BAR_HEIGHT} rounded={BAR_HEIGHT / 2} bg="$background04" overflow="hidden">
                    <UI.View
                        position="absolute"
                        t={0}
                        b={0}
                        l={`${start * 100}%`}
                        width={`${Math.max(0, end - start) * 100}%`}
                        rounded={BAR_HEIGHT / 2}
                        bg={SUN_COLOR}
                    />
                </UI.View>

                <UI.XStack justify="space-between">
                    <UI.Typo.Text fontSize="$1" opacity={0.7}>{formatDuration(t, day.daylight, true)}</UI.Typo.Text>
                    {day.delta != null && (
                        <UI.Typo.Text fontSize="$1" opacity={0.7}>{formatDelta(t, day.delta)}</UI.Typo.Text>
                    )}
                </UI.XStack>
            </UI.YStack>
        </UI.XStack>
    );
};

export default React.memo(SolarDayRow);
