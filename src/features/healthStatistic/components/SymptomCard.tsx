import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";
import UI from "src/shared/components/ui";
import Charts from "src/shared/components/charts";
import Format from "src/shared/components/format";
import { SymptomStatistic } from "../types/DiaryHealthStatisticItem";
import TrendCard from "./TrendCard";
import { CHART_COLORS, PAIN_DOMAIN, toPoints } from "./chartConfig";
import useChartTheme from "./useChartTheme";

type Props = {
    symptom: SymptomStatistic;
    xDomain: [Date, Date];
};

const Y_DOMAINS = { y0: PAIN_DOMAIN };

const SymptomCard: React.FC<Props> = ({ symptom, xDomain }) => {
    const { t } = useTranslation();
    const chartTheme = useChartTheme();

    const sets = useMemo(() => [{
        id: symptom.id,
        data: toPoints(symptom.series),
        color: CHART_COLORS.pain,
        strokeWidth: 2,
        showPoints: true,
    }], [symptom.id, symptom.series]);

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
