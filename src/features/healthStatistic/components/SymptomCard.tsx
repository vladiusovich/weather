import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";
import UI from "@shared/components/ui";
import Charts from "@shared/components/charts";
import Format from "@shared/components/format";
import { SymptomStatistic } from "../types/DiaryHealthStatisticItem";
import TrendCard from "./TrendCard";
import { PAIN_DOMAIN, toPoints } from "./chartConfig";
import useChartTheme, { useChartColors } from "./useChartTheme";

type Props = {
    symptom: SymptomStatistic;
    xDomain: [Date, Date];
};

const Y_DOMAINS = { y0: PAIN_DOMAIN };

const SymptomCard: React.FC<Props> = ({ symptom, xDomain }) => {
    const { t } = useTranslation();
    const chartTheme = useChartTheme();
    const chartColors = useChartColors();

    const sets = useMemo(() => [{
        id: symptom.id,
        data: toPoints(symptom.series),
        color: chartColors.pain,
        strokeWidth: 2,
        showPoints: true,
    }], [symptom.id, symptom.series, chartColors.pain]);

    return (
        <UI.Paper gap="$2">
            <UI.XStack justify="space-between" items="center" gap="$2" flexWrap="wrap">
                <Format.Symptom name={symptom.name} fontWeight="600" />
                <TrendCard title={t("screens.healthStatistic.trend.week")} trend={symptom.weekTrend} compact />
            </UI.XStack>

            {symptom.series.length === 0
                ? (
                    <UI.Typo.Text fontSize="$2" color="$color10">
                        {t("screens.healthStatistic.noPeriodData")}
                    </UI.Typo.Text>
                )
                : (
                    <Charts.LineChart
                        height={120}
                        dataSet={sets}
                        xKind="time"
                        xDomain={xDomain}
                        yDomains={Y_DOMAINS}
                        theme={chartTheme}
                    />
                )}
        </UI.Paper>
    );
};

export default SymptomCard;
