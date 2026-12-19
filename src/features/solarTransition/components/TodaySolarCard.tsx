import React from "react";
import { useTranslation } from "react-i18next";
import { Dayjs } from "dayjs";
import { ArrowDown, ArrowUp, Sunrise, Sunset } from "@shared/components/icons";
import UI from "@shared/components/ui";
import { TIME_FORMAT } from "@utils/datetime.helper";
import SunArc from "./SunArc";
import { formatDelta, formatDuration, SolarDay } from "../utils/solar.helpers";

type Props = {
    today: SolarDay;
    /** Used to count down to the next sunrise after sunset */
    tomorrow?: SolarDay;
    now: Dayjs;
};

const TimeLabel: React.FC<{ icon: React.ReactNode; label: string; time: Dayjs; align: "flex-start" | "flex-end" }> = ({
    icon, label, time, align,
}) => (
    <UI.YStack items={align} gap="$1">
        <UI.XStack gap="$1.5" items="center">
            {icon}
            <UI.Typo.Text fontSize="$2" opacity={0.7}>{label}</UI.Typo.Text>
        </UI.XStack>
        <UI.Typo.Text fontSize="$7" fontWeight="600">{time.format(TIME_FORMAT)}</UI.Typo.Text>
    </UI.YStack>
);

const TodaySolarCard: React.FC<Props> = ({ today, tomorrow, now }) => {
    const { t } = useTranslation();

    let countdown: { label: string; seconds: number } | null = null;
    if (now.isBefore(today.sunrise)) {
        countdown = { label: t("meteo.solar.untilSunrise"), seconds: today.sunrise.diff(now, "second") };
    } else if (now.isBefore(today.sunset)) {
        countdown = { label: t("meteo.solar.untilSunset"), seconds: today.sunset.diff(now, "second") };
    } else if (tomorrow) {
        countdown = { label: t("meteo.solar.untilSunrise"), seconds: tomorrow.sunrise.diff(now, "second") };
    }

    const DeltaIcon = (today.delta ?? 0) >= 0 ? ArrowUp : ArrowDown;

    return (
        <UI.Paper p={0} overflow="hidden">
            <UI.View>
                <SunArc sunrise={today.sunrise} sunset={today.sunset} now={now} />
                <UI.Typo.Text position="absolute" t="$3" l="$4" fontSize="$4" fontWeight="600">
                    {t("meteo.solar.today")}
                </UI.Typo.Text>
            </UI.View>

            <UI.YStack p="$4" gap="$3">
                <UI.XStack justify="space-between">
                    <TimeLabel
                        align="flex-start"
                        icon={<Sunrise size={16} />}
                        label={t("meteo.solar.sunrise")}
                        time={today.sunrise}
                    />
                    <TimeLabel
                        align="flex-end"
                        icon={<Sunset size={16} />}
                        label={t("meteo.solar.sunset")}
                        time={today.sunset}
                    />
                </UI.XStack>

                <UI.Separator />

                <UI.XStack gap="$3">
                    <UI.YStack flex={1} gap="$1">
                        <UI.Typo.Text fontSize="$2" opacity={0.7}>{t("meteo.solar.daylight")}</UI.Typo.Text>
                        <UI.Typo.Text fontSize="$5" fontWeight="600">{formatDuration(t, today.daylight)}</UI.Typo.Text>
                        {today.delta != null && (
                            <UI.XStack gap="$1" items="center" opacity={0.7}>
                                <DeltaIcon size={12} />
                                <UI.Typo.Text fontSize="$1">
                                    {formatDelta(t, today.delta)} {t("meteo.solar.vsYesterday")}
                                </UI.Typo.Text>
                            </UI.XStack>
                        )}
                    </UI.YStack>

                    {countdown && (
                        <UI.YStack flex={1} gap="$1" items="flex-end">
                            <UI.Typo.Text fontSize="$2" opacity={0.7}>{countdown.label}</UI.Typo.Text>
                            <UI.Typo.Text fontSize="$5" fontWeight="600">{formatDuration(t, countdown.seconds)}</UI.Typo.Text>
                        </UI.YStack>
                    )}
                </UI.XStack>
            </UI.YStack>
        </UI.Paper>
    );
};

export default TodaySolarCard;
