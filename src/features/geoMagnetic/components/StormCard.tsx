import React from "react";
import dayjs from "dayjs";
import { TFunction } from "i18next";
import { useTranslation } from "react-i18next";
import { Zap } from "@shared/components/icons";
import UI from "@shared/components/ui";
import { getDayOfWeek, TIME_FORMAT } from "@utils/datetime.helper";
import { KpLevel } from "@domain/factors/kpLevel";
import { KP_LEVEL_COLORS } from "@shared/components/weatherFactor/kpLevelColors";
import { StormEpisode, StormSummary } from "../utils/geoMagnetic.helpers";

type Props = {
    summary: StormSummary;
    now: number;
};

const HOUR_MS = 3_600_000;

/** "Mon 14:00" in local time */
const formatMoment = (t: TFunction, iso: string) => {
    const d = dayjs(iso);
    const dow = getDayOfWeek(d.format("YYYY-MM-DD"));
    return `${dow ? t(`meteo.daysOfWeekShort.${dow}`) : d.format("DD.MM")} ${d.format(TIME_FORMAT)}`;
};

/** "9 h", "1 d 3 h" */
const formatHours = (t: TFunction, ms: number) => {
    const hours = Math.max(0, Math.round(ms / HOUR_MS));
    return hours >= 24
        ? t("meteo.geo.storm.days", { d: Math.floor(hours / 24), h: hours % 24 })
        : t("meteo.geo.storm.hours", { h: hours });
};

const Line: React.FC<{ storm: StormEpisode; title: string; details: string }> = ({ storm, title, details }) => {
    const { t } = useTranslation();
    const color = KP_LEVEL_COLORS[`g${storm.maxLevel}` as KpLevel];

    return (
        <UI.XStack gap="3" items="flex-start">
            <UI.View w={10} h={10} mt="1-5" rounded={5} bg={color} />
            <UI.YStack flex={1} gap="0-5">
                <UI.Typo.Text fontSize="2" fontWeight="600">{title}</UI.Typo.Text>
                <UI.Typo.Text fontSize="1" opacity={0.7}>
                    {details}
                    {" · "}
                    {t("meteo.geo.storm.max", { level: t(`meteo.geo.gScale.${storm.maxLevel}`) })}
                </UI.Typo.Text>
            </UI.YStack>
        </UI.XStack>
    );
};

/**
 * ⚡ Geomagnetic storms
 * ● Storm in progress since Mon 14:00
 *   9 h so far, forecast until Tue 03:00 · peak G2 (moderate)
 * ● Storm expected: Thu 15:00
 *   about 6 h · peak G1 (minor)
 * Effects of storms on wellbeing are usually looked for on the storm day and 1–2 days after it...
 */
const StormCard: React.FC<Props> = ({ summary, now }) => {
    const { t } = useTranslation();
    const { current, upcoming, last } = summary;

    return (
        <UI.Paper gap="3">
            <UI.XStack gap="2" items="center">
                <Zap size={16} />
                <UI.Typo.Text fontSize="2" fontWeight="600">{t("meteo.geo.storm.title")}</UI.Typo.Text>
            </UI.XStack>

            {current && (
                <Line
                    storm={current}
                    title={t("meteo.geo.storm.current", { start: formatMoment(t, current.start) })}
                    details={t(current.hasForecast ? "meteo.geo.storm.lastsForecast" : "meteo.geo.storm.lasts", {
                        duration: formatHours(t, now - Date.parse(current.start)),
                        end: formatMoment(t, current.end),
                    })}
                />
            )}

            {upcoming && (
                <Line
                    storm={upcoming}
                    title={t("meteo.geo.storm.upcoming", { start: formatMoment(t, upcoming.start) })}
                    details={t("meteo.geo.storm.approxDuration", {
                        duration: formatHours(t, Date.parse(upcoming.end) - Date.parse(upcoming.start)),
                    })}
                />
            )}

            {/* the last one matters only while nothing is going on */}
            {!current && last && (
                <Line
                    storm={last}
                    title={t("meteo.geo.storm.last", { start: formatMoment(t, last.start) })}
                    details={t("meteo.geo.storm.ended", {
                        duration: formatHours(t, Date.parse(last.end) - Date.parse(last.start)),
                        end: formatMoment(t, last.end),
                    })}
                />
            )}

            {!current && !upcoming && !last && (
                <UI.Typo.Text fontSize="1" opacity={0.7}>{t("meteo.geo.storm.none")}</UI.Typo.Text>
            )}

            <UI.Typo.Text fontSize="1" opacity={0.6}>{t("meteo.geo.storm.hint")}</UI.Typo.Text>
        </UI.Paper>
    );
};

export default StormCard;
