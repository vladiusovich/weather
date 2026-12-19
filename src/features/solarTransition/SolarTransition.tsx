import React, { useMemo } from "react";
import { ScrollView } from "react-native";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { CalendarDays } from "@shared/components/icons";
import UI from "@shared/components/ui";
import useAppContext from "@hooks/useAppContext";
import TodaySolarCard from "./components/TodaySolarCard";
import SolarDayRow from "./components/SolarDayRow";
import { toSolarDays } from "./utils/solar.helpers";
import { useNow } from "@hooks/useNow";

const SolarTransition = () => {
    const { t } = useTranslation();
    const { appStore } = useAppContext();
    const now = useNow();

    const daily = appStore.weather.weatherData.daily;
    // recompute "today" only when data or calendar day changes
    const nowDay = now.format("YYYY-MM-DD");
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const days = useMemo(() => toSolarDays(daily, now), [daily, nowDay]);

    const todayIndex = days.findIndex(d => d.isToday);
    const today = days[todayIndex] ?? days[0];
    const tomorrow = todayIndex >= 0 ? days[todayIndex + 1] : days[1];

    if (!today) {
        return (
            <UI.FallbackMessage
                header={t("meteo.solar.title")}
                description={t("meteo.solar.empty")}
            />
        );
    }

    return (
        <UI.ScreenWrapper Component={ScrollView} showsVerticalScrollIndicator={false}>
            <UI.YStack gap="$3" py="$3">
                <TodaySolarCard today={today} tomorrow={tomorrow} now={now} />

                <UI.Paper px="$2" gap="$1">
                    <UI.XStack gap="$2" items="center" px="$2" pb="$2">
                        <CalendarDays size={16} />
                        <UI.Typo.Text fontSize="$4" fontWeight="600">{t("meteo.solar.byDays")}</UI.Typo.Text>
                    </UI.XStack>
                    {days.map(d => <SolarDayRow key={d.key} day={d} />)}
                </UI.Paper>
            </UI.YStack>
        </UI.ScreenWrapper>
    );
};

export default observer(SolarTransition);
