import { BookHeart, CloudSun, ChartBar } from "@shared/components/icons";
import type { ColorValue } from "react-native";
import { Tabs, router, useSegments } from "expo-router";
import { observer } from "mobx-react-lite";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import Router from "@shared/route";
import useAppContext from "@hooks/useAppContext";
import UI from "@shared/components/ui";
import { SettingsHeaderButton } from "@shared/route/useHeaderOptions";
import DiaryFilterButton from "@features/diary/filter/DiaryFilterButton";

const tabBarIcon = (Icon: React.ElementType, strokeWidth = 1) => {
    const TabBarIcon = ({
        color,
        size,
    }: {
        focused: boolean;
        color: ColorValue;
        size: number;
    }) => (
        <Icon
            color={color}
            size={size}
            strokeWidth={strokeWidth}
        />
    );

    return TabBarIcon;
};

const DiaryHeaderRight = () => (
    <UI.XStack items="center" gap="$5">
        <DiaryFilterButton />
        <SettingsHeaderButton />
    </UI.XStack>
);

const TabsLayout = () => {
    const { t } = useTranslation();
    const { appStore } = useAppContext();
    const segments = useSegments();
    const showWeather = appStore.settings.showWeatherFactors;
    const isOnWeatherTab = (segments as string[]).includes("weather");

    // weather got hidden while its tab was focused: fall back to the diary
    useEffect(() => {
        if (!showWeather && isOnWeatherTab) {
            router.replace("/");
        }
    }, [showWeather, isOnWeatherTab]);

    return (
        <Router.AppTabsRouter>
            <Tabs.Screen
                name='index'
                options={{
                    title: t("common.tabsScreen.diary"),
                    tabBarIcon: tabBarIcon(BookHeart),
                    headerRight: DiaryHeaderRight,
                }}
            />
            <Tabs.Screen
                name='healthStatistic'
                options={{
                    title: t("common.tabsScreen.healthStatistic"),
                    tabBarIcon: tabBarIcon(ChartBar)
                }}
            />
            <Tabs.Screen
                name='weather'
                options={{
                    title: t("common.tabsScreen.weather"),
                    tabBarIcon: tabBarIcon(CloudSun),
                    // null hides the tab (expo-router turns it into tabBarItemStyle display: none)
                    href: showWeather ? undefined : null,
                }}
            />
        </Router.AppTabsRouter >
    );
};

export default observer(TabsLayout);
