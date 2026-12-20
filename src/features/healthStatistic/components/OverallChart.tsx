import React, { useMemo } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import UI from "@shared/components/ui";
import Charts from "@shared/components/charts";
import { DataSet } from "@shared/components/charts/d3/lineChart/types";
import HealthStatisticStore from "../store/HealthStatisticStore";
import { KP_DOMAIN, PAIN_DOMAIN, toPoints } from "./chartConfig";
import Legend from "./Legend";
import useChartTheme, { useChartColors } from "./useChartTheme";

type Props = {
    healthStatisticStore: HealthStatisticStore;
    /** The Kp toggle is offered only when weather factors are enabled in settings */
    allowKpOverlay: boolean;
};

const OverallChart: React.FC<Props> = ({ healthStatisticStore, allowKpOverlay }) => {
    const { t } = useTranslation();
    const chartTheme = useChartTheme();
    const chartColors = useChartColors();
    const showKp = allowKpOverlay && healthStatisticStore.showKpOverlay;

    const painSeries = healthStatisticStore.visibleOverallSeries;
    const kpSeries = healthStatisticStore.visibleKp;
    // Kp is drawn only when the overlay is on and its data has actually loaded
    const hasKpData = showKp && !healthStatisticStore.isKpLoading && kpSeries.length > 0;

    const sets = useMemo(() => {
        const result: DataSet[] = [{
            id: "pain",
            data: toPoints(painSeries),
            color: chartColors.pain,
            strokeWidth: 2,
            showPoints: true,
        }];

        if (hasKpData) {
            result.push({
                id: "kp",
                data: toPoints(kpSeries),
                color: chartColors.kp,
                yAxisId: "kp",
            });
        }

        return result;
    }, [painSeries, kpSeries, hasKpData, chartColors]);

    // Fixed scales: pain 0–10 and Kp 0–9, so charts of different periods are comparable
    const yDomains = useMemo((): Record<string, [number, number]> => (hasKpData
        ? { y0: PAIN_DOMAIN, kp: KP_DOMAIN }
        : { y0: PAIN_DOMAIN }
    ), [hasKpData]);

    return (
        <UI.Paper gap="3">
            <UI.YStack gap="1">
                <UI.Typo.H6>{t("screens.healthStatistic.overall")}</UI.Typo.H6>
                <UI.Typo.Text fontSize="1" color="textMuted">
                    {t("screens.healthStatistic.overallHint")}
                </UI.Typo.Text>
            </UI.YStack>

            {painSeries.length === 0
                ? (
                    <UI.Typo.Text fontSize="2" color="textMuted" py="6" text="center">
                        {t("screens.healthStatistic.noPeriodData")}
                    </UI.Typo.Text>
                )
                : (
                    <Charts.LineChart
                        height={220}
                        dataSet={sets}
                        xKind="time"
                        xDomain={healthStatisticStore.xDomain}
                        yDomains={yDomains}
                        theme={chartTheme}
                    />
                )}

            <Legend
                items={[
                    { label: t("screens.healthStatistic.legend.pain"), color: chartColors.pain },
                    ...(hasKpData ? [{ label: t("screens.healthStatistic.legend.kp"), color: chartColors.kp }] : []),
                ]}
            />

            {allowKpOverlay && (
                <UI.YStack gap="1">
                    <UI.XStack justify="space-between" items="center">
                        <UI.Typo.Text fontSize="2">{t("screens.healthStatistic.kpOverlay")}</UI.Typo.Text>
                        {healthStatisticStore.isKpLoading
                            ? (
                                // Fixed box: Loader's own wrapper is flex={1} and would stretch across the row
                                <UI.YStack w={20} h={20} items="center" justify="center">
                                    <UI.Loader isLoading size="small" />
                                </UI.YStack>
                            )
                            : (
                                <UI.Switch
                                    checked={healthStatisticStore.showKpOverlay}
                                    onCheckedChange={v => healthStatisticStore.setShowKpOverlay(v)}
                                    size="xs"
                                />
                            )}
                    </UI.XStack>
                    {showKp && !!healthStatisticStore.kpError && (
                        <UI.Typo.Text fontSize="1" color="red-10">
                            {t("screens.healthStatistic.kpError")}
                        </UI.Typo.Text>
                    )}
                </UI.YStack>
            )}
        </UI.Paper>
    );
};

export default observer(OverallChart);
