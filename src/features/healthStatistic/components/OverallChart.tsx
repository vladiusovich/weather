import React, { useMemo } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { Switch } from "tamagui";
import UI from "src/shared/components/ui";
import Charts from "src/shared/components/charts";
import { DataSet } from "src/shared/components/charts/d3/lineChart/types";
import HealthStatisticStore from "../store/HealthStatisticStore";
import { CHART_COLORS, KP_DOMAIN, PAIN_DOMAIN, toPoints } from "./chartConfig";
import Legend from "./Legend";

type Props = {
    store: HealthStatisticStore;
    /** The Kp toggle is offered only when weather factors are enabled in settings */
    allowKpOverlay: boolean;
};

const OverallChart: React.FC<Props> = ({ store, allowKpOverlay }) => {
    const { t } = useTranslation();
    const showKp = allowKpOverlay && store.showKpOverlay;

    const painSeries = store.visibleOverallSeries;
    const kpSeries = store.visibleKp;

    const sets = useMemo(() => {
        const result: DataSet[] = [{
            id: "pain",
            data: toPoints(painSeries),
            color: CHART_COLORS.pain,
            strokeWidth: 2,
            showPoints: true,
        }];

        if (showKp && kpSeries.length > 0) {
            result.push({
                id: "kp",
                data: toPoints(kpSeries),
                color: CHART_COLORS.kp,
                yAxisId: "kp",
            });
        }

        return result;
    }, [painSeries, kpSeries, showKp]);

    // Fixed scales: pain 0–10 and Kp 0–9, so charts of different periods are comparable
    const yDomains = useMemo((): Record<string, [number, number]> => (showKp && kpSeries.length > 0
        ? { y0: PAIN_DOMAIN, kp: KP_DOMAIN }
        : { y0: PAIN_DOMAIN }
    ), [showKp, kpSeries.length]);

    return (
        <UI.Paper gap="$3">
            <UI.YStack gap="$1">
                <UI.Typo.H6>{t("screens.healthStatistic.overall")}</UI.Typo.H6>
                <UI.Typo.Text fontSize="$2" color="$color10">
                    {t("screens.healthStatistic.overallHint")}
                </UI.Typo.Text>
            </UI.YStack>

            {painSeries.length === 0
                ? (
                    <UI.Typo.Text color="$color10" py="$6" text="center">
                        {t("screens.healthStatistic.noPeriodData")}
                    </UI.Typo.Text>
                )
                : (
                    <Charts.LineChart
                        height={220}
                        dataSet={sets}
                        xKind="time"
                        xDomain={store.xDomain}
                        yDomains={yDomains}
                    />
                )}

            {showKp && (
                <Legend
                    items={[
                        { label: t("screens.healthStatistic.legend.pain"), color: CHART_COLORS.pain },
                        { label: t("screens.healthStatistic.legend.kp"), color: CHART_COLORS.kp },
                    ]}
                />
            )}

            {allowKpOverlay && (
                <UI.YStack gap="$1">
                    <UI.XStack justify="space-between" items="center">
                        <UI.Typo.Text>{t("screens.healthStatistic.kpOverlay")}</UI.Typo.Text>
                        <UI.XStack gap="$2" items="center">
                            {store.isKpLoading && <UI.Loader isLoading size="small" />}
                            <Switch
                                size="$3"
                                checked={store.showKpOverlay}
                                onCheckedChange={v => store.setShowKpOverlay(v)}
                            >
                                <Switch.Thumb animation="quick" />
                            </Switch>
                        </UI.XStack>
                    </UI.XStack>
                    {showKp && !!store.kpError && (
                        <UI.Typo.Text fontSize="$2" color="$red10">
                            {t("screens.healthStatistic.kpError")}
                        </UI.Typo.Text>
                    )}
                </UI.YStack>
            )}
        </UI.Paper>
    );
};

export default observer(OverallChart);
