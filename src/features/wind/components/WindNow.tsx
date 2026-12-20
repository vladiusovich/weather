import React from "react";
import { useTranslation } from "react-i18next";
import UI from "@shared/components/ui";
import useWindFormat from "../hooks/useWindFormat";
import { toBeaufort, WindHour } from "../utils/wind.utils";
import WindCompass from "./WindCompass";

type Props = {
    /** "Now" or the hour picked in the strip */
    title: string;
    hour: WindHour;
};

const Fact: React.FC<{ value: string; label: string }> = ({ value, label }) => (
    <UI.YStack flex={1} gap="0-5" items="center">
        <UI.Typo.Text fontSize="5" fontWeight="600">{value}</UI.Typo.Text>
        <UI.Typo.Text fontSize="2" color="textMuted" text="center">{label}</UI.Typo.Text>
    </UI.YStack>
);

/** Compass, speed and direction of one hour with its gusts, degrees and Beaufort number below */
const WindNow: React.FC<Props> = ({ title, hour }) => {
    const { t } = useTranslation();
    const format = useWindFormat();
    const { speed, gust, direction } = hour;
    const beaufort = toBeaufort(speed);

    return (
        <UI.Paper py="3" gap="2" items="center">
            <UI.Typo.Text fontSize="4" fontWeight="600">{title}</UI.Typo.Text>

            <WindCompass from={direction} label={`${format.from(direction)}, ${format.speed(speed)}`} />

            <UI.YStack items="center">
                <UI.XStack gap="1-5" items="baseline">
                    <UI.Typo.Text fontSize="8" fontWeight="300">{Math.round(speed)}</UI.Typo.Text>
                    <UI.Typo.Text fontSize="4" color="textMuted">{t("meteo.wind.unit")}</UI.Typo.Text>
                </UI.XStack>
                <UI.Typo.Text fontSize="5" fontWeight="600" text="center">{format.from(direction)}</UI.Typo.Text>
                {/* keeps its line when it is calm, so the screen doesn't jump between hours */}
                <UI.Typo.Text fontSize="3" color="textMuted" text="center">
                    {direction === null ? "\u00A0" : format.to(direction)}
                </UI.Typo.Text>
            </UI.YStack>

            <UI.Separator self="stretch" borderColor="surfaceHighlight" />
            <UI.XStack self="stretch" gap="2">
                <Fact value={gust === null ? "—" : format.speed(gust)} label={t("meteo.wind.gusts")} />
                <Fact
                    value={direction === null ? "—" : `${Math.round(direction)}°`}
                    label={t("meteo.wind.blowsFrom")}
                />
                <Fact
                    value={t("meteo.wind.beaufort", { value: beaufort })}
                    label={t(`meteo.wind.beaufortNames.${beaufort}`)}
                />
            </UI.XStack>
        </UI.Paper>
    );
};

export default WindNow;
