import React from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { Zap } from "@shared/components/icons";
import UI from "@shared/components/ui";
import HealthStatisticStore from "../store/HealthStatisticStore";
import { ImpactGroup } from "../types/DiaryHealthStatisticItem";
import { MIN_IMPACT_DAYS, STORM_LAGS, TREND_THRESHOLD } from "../utils/statistic.utils";

type Props = { healthStatisticStore: HealthStatisticStore };

const formatDelta = (delta: number) => `${delta > 0 ? "+" : "−"}${Math.abs(delta).toFixed(1)}`;

/** More pain than on calm days is red, less is green, a small difference is neutral */
const deltaColor = (delta: number) => {
    if (delta >= TREND_THRESHOLD) return "$red10";
    if (delta <= -TREND_THRESHOLD) return "$green10";
    return "$color10";
};

const Row: React.FC<{ label: string; group: ImpactGroup; showDelta: boolean }> = ({ label, group, showDelta }) => {
    const { t } = useTranslation();

    return (
        <UI.XStack gap="$3" items="center">
            <UI.YStack flex={1}>
                <UI.Typo.Text fontSize="$3">{label}</UI.Typo.Text>
                <UI.Typo.Text fontSize="$1" color="$color10">
                    {t("screens.healthStatistic.stormImpact.days", { count: group.days })}
                </UI.Typo.Text>
            </UI.YStack>
            <UI.Typo.Text fontSize="$5" fontWeight="600">
                {group.average === null ? "—" : group.average.toFixed(1)}
            </UI.Typo.Text>
            <UI.Typo.Text
                width={44}
                text="right"
                fontSize="$2"
                color={showDelta && group.delta !== null ? deltaColor(group.delta) as any : "$color10"}
            >
                {showDelta && group.delta !== null ? formatDelta(group.delta) : ""}
            </UI.Typo.Text>
        </UI.XStack>
    );
};

/**
 * Well-being and geomagnetic storms
 * On the storm day  3.4  +1.2
 * A day after       2.9  +0.7
 * 2 days after      2.3  +0.1
 * Calm days         2.2
 */
const StormImpactCard: React.FC<Props> = ({ healthStatisticStore }) => {
    const { t } = useTranslation();
    const impact = healthStatisticStore.stormImpact;

    const lagLabels = STORM_LAGS.map(lag => t(`screens.healthStatistic.stormImpact.lag${lag}`));

    let body: React.ReactNode;
    if (healthStatisticStore.isKpLoading && healthStatisticStore.kp.length === 0) {
        body = <UI.Typo.Text fontSize="$2" color="$color10">{t("screens.healthStatistic.stormImpact.loading")}</UI.Typo.Text>;
    } else if (healthStatisticStore.kpError) {
        body = <UI.Typo.Text fontSize="$2" color="$red10">{t("screens.healthStatistic.kpError")}</UI.Typo.Text>;
    } else if (!impact.enoughData) {
        body = (
            <UI.Typo.Text fontSize="$2" color="$color10">
                {t("screens.healthStatistic.stormImpact.notEnough", {
                    min: MIN_IMPACT_DAYS,
                    storm: impact.lags[0].days,
                    calm: impact.calm.days,
                })}
            </UI.Typo.Text>
        );
    } else {
        body = (
            <UI.YStack gap="$2.5">
                {impact.lags.map((group, lag) => (
                    <Row key={lag} label={lagLabels[lag]} group={group} showDelta />
                ))}
                <UI.Separator />
                <Row label={t("screens.healthStatistic.stormImpact.calm")} group={impact.calm} showDelta={false} />
                <UI.Typo.Text fontSize="$1" color="$color10">{t("screens.healthStatistic.stormImpact.note")}</UI.Typo.Text>
            </UI.YStack>
        );
    }

    return (
        <UI.Paper gap="$2.5">
            <UI.XStack gap="$2" items="center">
                <Zap size={16} />
                <UI.Typo.Text fontSize="$4" fontWeight="600">{t("screens.healthStatistic.stormImpact.title")}</UI.Typo.Text>
            </UI.XStack>
            <UI.Typo.Text fontSize="$2" color="$color10">{t("screens.healthStatistic.stormImpact.hint")}</UI.Typo.Text>
            {impact.stormDays > 0 && !healthStatisticStore.kpError && (
                <UI.Typo.Text fontSize="$2" color="$color10">
                    {t("screens.healthStatistic.stormImpact.stormDays", { count: impact.stormDays })}
                </UI.Typo.Text>
            )}
            {body}
        </UI.Paper>
    );
};

export default observer(StormImpactCard);
