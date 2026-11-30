import React from "react";
import { useTranslation } from "react-i18next";
import { Minus, TrendingDown, TrendingUp } from "@tamagui/lucide-icons-2";
import UI from "src/shared/components/ui";
import { Trend, TrendDirection } from "../types/DiaryHealthStatisticItem";

type Props = {
    title: string;
    trend: Trend;
    /** One-line layout for symptom cards */
    compact?: boolean;
};

// Less pain is better, so "better" points down
const TREND_VIEW: Record<TrendDirection, { icon: typeof Minus; color: string }> = {
    better: { icon: TrendingDown, color: "$green10" },
    worse: { icon: TrendingUp, color: "$red10" },
    stable: { icon: Minus, color: "$color10" },
    noData: { icon: Minus, color: "$color8" },
};

const formatDelta = (delta: number) => `${delta > 0 ? "+" : "−"}${Math.abs(delta).toFixed(1)}`;

const TrendCard: React.FC<Props> = ({ title, trend, compact = false }) => {
    const { t } = useTranslation();
    const view = TREND_VIEW[trend.direction];
    const Icon = view.icon;

    const label = t(`screens.healthStatistic.trend.${trend.direction}`);

    if (compact) {
        return (
            <UI.XStack gap="$1.5" items="center" accessibilityLabel={`${title}: ${label}`}>
                <Icon size={16} color={view.color as any} />
                <UI.Typo.Text fontSize="$2" color={view.color as any}>
                    {label}
                    {trend.delta !== null && ` (${formatDelta(trend.delta)})`}
                </UI.Typo.Text>
            </UI.XStack>
        );
    }

    return (
        <UI.Paper flex={1} gap="$1.5">
            <UI.Typo.Text fontSize="$2" color="$color10">{title}</UI.Typo.Text>
            <UI.XStack gap="$2" items="center">
                <Icon size={20} color={view.color as any} />
                <UI.Typo.Text fontSize="$4" fontWeight="600" color={view.color as any} shrink={1}>
                    {label}
                </UI.Typo.Text>
            </UI.XStack>
            {trend.current !== null && (
                <UI.Typo.Text fontSize="$2" color="$color10">
                    {t("screens.healthStatistic.trend.average", { value: trend.current.toFixed(1) })}
                </UI.Typo.Text>
            )}
            {trend.delta !== null && (
                <UI.Typo.Text fontSize="$2" color="$color10">
                    {t("screens.healthStatistic.trend.vsPrevious", { delta: formatDelta(trend.delta) })}
                </UI.Typo.Text>
            )}
        </UI.Paper>
    );
};

export default TrendCard;
