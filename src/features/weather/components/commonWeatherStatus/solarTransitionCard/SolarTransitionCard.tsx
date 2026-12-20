import React, { useMemo } from "react";
import { observer } from "mobx-react-lite";
import { useRouter } from "expo-router";
import { Dayjs } from "dayjs";
import { useTranslation } from "react-i18next";
import { Moon, Sun } from "@shared/components/icons";
import useAppContext from "@hooks/useAppContext";
import { useNow } from "@hooks/useNow";
import UI from "@shared/components/ui";
import { TIME_FORMAT } from "@utils/datetime.helper";
import { toSolarDays } from "@features/solarTransition/utils/solar.helpers";
import StatTile from "../statTile/StatTile";

type SunTimeProps = {
    Icon: typeof Sun;
    time: Dayjs;
    /** The nearest upcoming event is bright, the other one is dimmed */
    active: boolean;
};

const SunTime: React.FC<SunTimeProps> = ({ Icon, time, active }) => (
    <UI.XStack gap="1-5" items="center" opacity={active ? 1 : 0.45}>
        <Icon size={18} strokeWidth={1.5} />
        <UI.Typo.Text fontSize="3" fontWeight={active ? "600" : "400"}>
            {time.format(TIME_FORMAT)}
        </UI.Typo.Text>
    </UI.XStack>
);

/**
 * ☀ 07:12   ☾ 16:40
 * Opens the detailed "Sunrise and sunset" screen on press.
 */
const SolarTransitionCard: React.FC = () => {
    const { t } = useTranslation();
    const { appStore } = useAppContext();
    const router = useRouter();
    const now = useNow();

    const daily = appStore.weather.weatherData.daily;
    const nowDay = now.format("YYYY-MM-DD");
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const days = useMemo(() => toSolarDays(daily, now), [daily, nowDay]);

    const today = days.find(d => d.isToday) ?? days[0];
    if (!today) {
        return null;
    }

    // daytime → sunset is next; otherwise (morning or after sunset) → sunrise
    const isDay = now.isAfter(today.sunrise) && now.isBefore(today.sunset);

    return (
        <StatTile
            flex={3}
            accessibilityLabel={[
                `${t("meteo.solar.sunrise")} ${today.sunrise.format(TIME_FORMAT)}`,
                `${t("meteo.solar.sunset")} ${today.sunset.format(TIME_FORMAT)}`,
            ].join(", ")}
            onPress={() => router.push("/solarTransition")}
        >
            <UI.XStack gap="4" items="center">
                <SunTime Icon={Sun} time={today.sunrise} active={!isDay} />
                <SunTime Icon={Moon} time={today.sunset} active={isDay} />
            </UI.XStack>
        </StatTile>
    );
};

export default observer(SolarTransitionCard);
