import React, { useCallback, useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { router, useFocusEffect } from "expo-router";
import { ChartLine, FileDown } from "@shared/components/icons";
import { ScrollView, View } from "react-native";
import UI from "@shared/components/ui";
import useAppContext from "@hooks/useAppContext";
import HealthStatisticStore from "../store/HealthStatisticStore";
import DiaryStatisticService from "../service/DiaryStatisticService";
import TrendCard from "./TrendCard";
import PeriodSelector from "./PeriodSelector";
import OverallChart from "./OverallChart";
import SymptomCard from "./SymptomCard";
import StormImpactCard from "./StormImpactCard";

const HealthStatistic = (() => {
    const { t } = useTranslation();
    const { unitOfWork, services, appStore } = useAppContext();

    const [healthStatisticStore] = useState(() => new HealthStatisticStore({
        diaryStatisticService: new DiaryStatisticService(unitOfWork),
        geoMagneticService: services.geoMagneticService,
    }));

    const showWeatherFactors = appStore.settings.showWeatherFactors;
    useEffect(() => {
        healthStatisticStore.setShowStormImpact(showWeatherFactors);
    }, [healthStatisticStore, showWeatherFactors]);

    // Reload on every visit: notes may have been added on the diary tab
    useFocusEffect(useCallback(() => {
        healthStatisticStore.fetch();
    }, [healthStatisticStore]));

    if (healthStatisticStore.error) {
        return (
            <UI.ScreenWrapper Component={View}>
                <UI.FallbackMessage
                    header={t("screens.healthStatistic.errors.header")}
                    description={t("screens.healthStatistic.errors.description")}
                    actions={[{
                        children: t("screens.healthStatistic.errors.submit"),
                        onPress: () => healthStatisticStore.fetch(),
                        mt: "3",
                    }]}
                />
            </UI.ScreenWrapper>
        );
    }

    if (!healthStatisticStore.hasData) {
        return (
            <UI.ScreenWrapper Component={View}>
                {healthStatisticStore.isLoading
                    ? <UI.Loader isLoading />
                    : (
                        <UI.FallbackMessage
                            icon={<ChartLine size={56} color="textMuted" />}
                            header={t("screens.healthStatistic.empty.header")}
                            description={
                                <UI.Typo.Text fontSize="2" text="center" color="textMuted">
                                    {t("screens.healthStatistic.empty.description")}
                                </UI.Typo.Text>
                            }
                        />
                    )}
            </UI.ScreenWrapper>
        );
    }

    return (
        <UI.ScreenWrapper
            Component={ScrollView}
            contentContainerStyle={{ gap: 12 }}
        >
            <UI.XStack gap="3">
                <TrendCard title={t("screens.healthStatistic.trend.week")} trend={healthStatisticStore.weekTrend} />
                <TrendCard title={t("screens.healthStatistic.trend.month")} trend={healthStatisticStore.monthTrend} />
            </UI.XStack>

            <PeriodSelector value={healthStatisticStore.period} onChange={p => healthStatisticStore.setPeriod(p)} />

            <OverallChart healthStatisticStore={healthStatisticStore} allowKpOverlay={showWeatherFactors} />

            {showWeatherFactors && <StormImpactCard healthStatisticStore={healthStatisticStore} />}

            {healthStatisticStore.symptoms.length > 0 && (
                <UI.Typo.H6 mt="2">{t("screens.healthStatistic.bySymptom")}</UI.Typo.H6>
            )}
            {healthStatisticStore.symptoms.map(s => (
                <SymptomCard key={s.id} symptom={s} xDomain={healthStatisticStore.xDomain} />
            ))}

            <UI.Button mt="2" size="xl" icon={FileDown} onPress={() => router.push("/export")}>
                {t("screens.healthStatistic.export")}
            </UI.Button>
        </UI.ScreenWrapper>
    );
});

export default observer(HealthStatistic);
