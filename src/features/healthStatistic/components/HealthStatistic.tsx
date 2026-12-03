import React, { useCallback, useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { router, useFocusEffect } from "expo-router";
import { ChartLine, FileDown } from "@tamagui/lucide-icons-2";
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

    const [store] = useState(() => new HealthStatisticStore({
        diaryStatisticService: new DiaryStatisticService(unitOfWork),
        geoMagneticService: services.geoMagneticService,
    }));

    const showWeatherFactors = appStore.settings.showWeatherFactors;
    useEffect(() => {
        store.setShowStormImpact(showWeatherFactors);
    }, [store, showWeatherFactors]);

    // Reload on every visit: notes may have been added on the diary tab
    useFocusEffect(useCallback(() => {
        store.fetch();
    }, [store]));

    if (store.error) {
        return (
            <UI.ScreenWrapper Component={View}>
                <UI.FallbackMessage
                    header={t("screens.healthStatistic.errors.header")}
                    description={t("screens.healthStatistic.errors.description")}
                    actions={[{
                        children: t("screens.healthStatistic.errors.submit"),
                        onPress: () => store.fetch(),
                        mt: "$3",
                    }]}
                />
            </UI.ScreenWrapper>
        );
    }

    if (!store.hasData) {
        return (
            <UI.ScreenWrapper Component={View}>
                {store.isLoading
                    ? <UI.Loader isLoading />
                    : (
                        <UI.FallbackMessage
                            icon={<ChartLine size={56} color="$color10" />}
                            header={t("screens.healthStatistic.empty.header")}
                            description={
                                <UI.Typo.Text text="center" color="$color10">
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
            <UI.XStack gap="$3">
                <TrendCard title={t("screens.healthStatistic.trend.week")} trend={store.weekTrend} />
                <TrendCard title={t("screens.healthStatistic.trend.month")} trend={store.monthTrend} />
            </UI.XStack>

            <PeriodSelector value={store.period} onChange={p => store.setPeriod(p)} />

            <OverallChart store={store} allowKpOverlay={showWeatherFactors} />

            {showWeatherFactors && <StormImpactCard healthStatisticStore={store} />}

            {store.symptoms.length > 0 && (
                <UI.Typo.H6 mt="$2">{t("screens.healthStatistic.bySymptom")}</UI.Typo.H6>
            )}
            {store.symptoms.map(s => (
                <SymptomCard key={s.id} symptom={s} xDomain={store.xDomain} />
            ))}

            <UI.Button mt="$2" size="$5" icon={FileDown} onPress={() => router.push("/export")}>
                {t("screens.healthStatistic.export")}
            </UI.Button>
        </UI.ScreenWrapper>
    );
});

export default observer(HealthStatistic);
