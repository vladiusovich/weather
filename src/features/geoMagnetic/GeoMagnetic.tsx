import React, { useEffect, useMemo } from "react";
import { RefreshControl, ScrollView } from "react-native";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { View } from "tamagui";
import { ChartColumn } from "@shared/components/icons";
import UI from "@shared/components/ui";
import useAppContext from "@hooks/useAppContext";
import useRefreshController from "@hooks/useRefreshController";
import { useNow } from "@hooks/useNow";
import CurrentKpCard from "./components/CurrentKpCard";
import StormAlertBanner from "./components/StormAlertBanner";
import KpDayRow, { LABEL_WIDTH, MAX_WIDTH } from "./components/KpDayRow";
import KpLegend from "./components/KpLegend";
import StormCard from "./components/StormCard";
import {
    findCurrentPoint, findPeak, findStorms, getActiveStormAlert, getStormSummary, getSlotLabels, groupByDay,
} from "./utils/geoMagnetic.helpers";

/** Kp now, storm bulletins, Kp by 3-hour slots from yesterday to the end of the forecast */
const GeoMagnetic = () => {
    const { t } = useTranslation();
    const { appStore } = useAppContext();
    const { spaceWeatherStore } = appStore.weather;
    const now = useNow(60_000);
    const { refreshing, handleRefresh } = useRefreshController(() => spaceWeatherStore.fetch());

    useEffect(() => {
        // normally loaded with the weather screen; covers a failed or skipped load
        if (!spaceWeatherStore.hasData && !spaceWeatherStore.isLoading) {
            spaceWeatherStore.fetch();
        }
    }, [spaceWeatherStore]);

    const nowMs = now.valueOf();
    const { kp, alerts } = spaceWeatherStore;
    // regroup only when data or calendar day changes
    const nowDay = now.format("YYYY-MM-DD");
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const days = useMemo(() => groupByDay(kp, now), [kp, nowDay]);
    const hourLabels = getSlotLabels(now.utcOffset());
    const current = findCurrentPoint(kp, nowMs);
    const peak = findPeak(kp, nowMs, Infinity);
    const alert = getActiveStormAlert(alerts, nowMs);
    const storms = useMemo(() => findStorms(kp), [kp]);
    const stormSummary = getStormSummary(storms, nowMs);

    if (!spaceWeatherStore.hasData) {
        if (spaceWeatherStore.isLoading) {
            return (
                <UI.ScreenWrapper Component={View}>
                    <UI.Loader isLoading size="large" />
                </UI.ScreenWrapper>
            );
        }

        return (
            <UI.FallbackMessage
                header={spaceWeatherStore.error ? t("meteo.errors.data.header") : t("meteo.geo.title")}
                description={spaceWeatherStore.error ? t("meteo.errors.data.description") : t("meteo.geo.empty")}
                actions={[{ onPress: () => spaceWeatherStore.fetch(), children: t("meteo.errors.data.submit") }]}
            />
        );
    }

    return (
        <UI.ScreenWrapper
            Component={ScrollView}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
        >
            <UI.YStack gap="$3" py="$3">
                <StormAlertBanner alert={alert} />
                <CurrentKpCard current={current} peak={peak} />
                <StormCard summary={stormSummary} now={nowMs} />

                <UI.Paper px="$2" gap="$1">
                    <UI.XStack gap="$2" items="center" px="$2" pb="$1">
                        <ChartColumn size={16} />
                        <UI.Typo.Text fontSize="$4" fontWeight="600">{t("meteo.geo.byDays")}</UI.Typo.Text>
                    </UI.XStack>
                    <UI.Typo.Text px="$2" pb="$2" fontSize="$2" opacity={0.7}>{t("meteo.geo.chartHint")}</UI.Typo.Text>

                    {days.map(day => <KpDayRow key={day.key} day={day} current={current} />)}

                    {/* hour axis, aligned with the bar columns */}
                    <UI.XStack gap="$3" px="$3" pt="$1">
                        <UI.View width={LABEL_WIDTH} />
                        <UI.XStack flex={1} gap={3}>
                            {hourLabels.map(label => (
                                <UI.Typo.Text key={label} flex={1} text="center" fontSize="$1" opacity={0.5}>
                                    {label}
                                </UI.Typo.Text>
                            ))}
                        </UI.XStack>
                        <UI.View width={MAX_WIDTH} />
                    </UI.XStack>
                </UI.Paper>

                <KpLegend />

                <UI.Typo.Text px="$2" fontSize="$1" opacity={0.5} text="center">
                    {t("meteo.geo.source")}
                </UI.Typo.Text>
            </UI.YStack>
        </UI.ScreenWrapper>
    );
};

export default observer(GeoMagnetic);
