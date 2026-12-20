import React from "react";
import { ScrollView } from "react-native";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import UI from "@shared/components/ui";
import { LevelThresholds } from "@domain/factors/level";
import { DEFAULT_PRESSURE_THRESHOLDS } from "@domain/factors/pressure";
import usePressure from "./hooks/usePressure";
import PressureChart from "./components/PressureChart";
import PressureDayCard from "./components/PressureDayCard";
import { convertPressure, formatPressure, formatPressureDelta, PressureUnit } from "@utils/pressureUnits.helper";

const HOUR_MS = 3_600_000;

/** A threshold in display units: 5 hPa -> "5" hPa / "3.8" mm Hg */
const formatThreshold = (hPa: number, unit: PressureUnit) =>
    String(Math.round(convertPressure(hPa, unit) * 10) / 10);

const thresholdParams = (levels: LevelThresholds, unit: PressureUnit, unitLabel: string) => ({
    moderate: formatThreshold(levels.moderate, unit),
    strong: formatThreshold(levels.strong, unit),
    unit: unitLabel,
});

/** Pressure now, today's and tomorrow's changes, hourly chart and how changes are rated */
const Pressure = () => {
    const { t } = useTranslation();
    const { points, current, outlook, unit, now } = usePressure();
    const unitLabel = t(`meteo.pressure.unit.${unit}`);

    if (!current) {
        return (
            <UI.FallbackMessage
                header={t("meteo.pressure.title")}
                description={t("meteo.pressure.empty")}
            />
        );
    }

    const before = points.find(p => p.time === current.time - 3 * HOUR_MS);

    return (
        <UI.ScreenWrapper Component={ScrollView} showsVerticalScrollIndicator={false}>
            <UI.YStack gap="3" py="3">
                <UI.Paper gap="1">
                    <UI.Typo.Text fontSize="2" fontWeight="600">{t("meteo.pressure.now")}</UI.Typo.Text>
                    <UI.XStack gap="2" items="baseline">
                        <UI.Typo.Text fontSize="8" fontWeight="700">{formatPressure(current.value, unit)}</UI.Typo.Text>
                        <UI.Typo.Text fontSize="1" opacity={0.7}>{unitLabel}</UI.Typo.Text>
                    </UI.XStack>
                    {before && (
                        <UI.Typo.Text fontSize="1" opacity={0.7}>
                            {t("meteo.pressure.last3h", {
                                delta: `${formatPressureDelta(current.value - before.value, unit)} ${unitLabel}`,
                            })}
                        </UI.Typo.Text>
                    )}
                </UI.Paper>

                <PressureDayCard title={t("meteo.pressure.today")} day={outlook.today} unit={unit} />
                <PressureDayCard title={t("meteo.pressure.tomorrow")} day={outlook.tomorrow} unit={unit} />

                <PressureChart points={points} now={now.valueOf()} unit={unit} />

                <UI.Paper gap="2">
                    <UI.Typo.Text fontSize="2" fontWeight="600">{t("meteo.pressure.about.title")}</UI.Typo.Text>
                    <UI.Typo.Text fontSize="1">{t("meteo.pressure.about.text")}</UI.Typo.Text>
                    <UI.Typo.Text fontSize="1">
                        {t("meteo.pressure.about.levels24h",
                            thresholdParams(DEFAULT_PRESSURE_THRESHOLDS.change24h, unit, unitLabel))}
                    </UI.Typo.Text>
                    <UI.Typo.Text fontSize="1">
                        {t("meteo.pressure.about.levels3h",
                            thresholdParams(DEFAULT_PRESSURE_THRESHOLDS.change3h, unit, unitLabel))}
                    </UI.Typo.Text>
                    <UI.Typo.Text fontSize="1" opacity={0.7}>{t("meteo.pressure.about.disclaimer")}</UI.Typo.Text>
                </UI.Paper>

                <UI.Typo.Text px="2" fontSize="1" opacity={0.5} text="center">
                    {t("meteo.pressure.source")}
                </UI.Typo.Text>
            </UI.YStack>
        </UI.ScreenWrapper>
    );
};

export default observer(Pressure);
