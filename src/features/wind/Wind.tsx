import React, { useState } from "react";
import { ScrollView } from "react-native";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import UI from "@shared/components/ui";
import { TIME_FORMAT } from "@utils/datetime.helper";
import useWind from "./hooks/useWind";
import WindNow from "./components/WindNow";
import WindHours from "./components/WindHours";
import WindDayCard from "./components/WindDayCard";

/**
 * Compass with the wind now or at the hour picked in the strip, the hours until the end of tomorrow,
 * today and tomorrow as whole days
 */
const Wind = () => {
    const { t } = useTranslation();
    const { current, upcoming, today, tomorrow, now } = useWind();
    const [pickedTime, setPickedTime] = useState<number | null>(null);

    if (!current) {
        return (
            <UI.FallbackMessage
                header={t("meteo.wind.title")}
                description={t("meteo.wind.empty")}
            />
        );
    }

    // a picked hour that has passed is no longer in the strip: back to now
    const hour = upcoming.find(h => h.time === pickedTime) ?? current;

    let title = t("meteo.pressure.now");
    if (hour.time !== current.time) {
        const time = dayjs(hour.time);
        const day = time.isSame(now, "day") ? t("meteo.pressure.today") : t("meteo.pressure.tomorrow");
        title = `${day}, ${time.format(TIME_FORMAT)}`;
    }

    return (
        <UI.ScreenWrapper Component={ScrollView} showsVerticalScrollIndicator={false}>
            <UI.YStack gap="3" py="3">
                <WindNow title={title} hour={hour} />
                <WindHours hours={upcoming} selectedTime={hour.time} onSelect={setPickedTime} />
                <UI.XStack gap="3">
                    <WindDayCard title={t("meteo.pressure.today")} day={today} />
                    <WindDayCard title={t("meteo.pressure.tomorrow")} day={tomorrow} />
                </UI.XStack>
                <UI.Typo.Text px="2" fontSize="1" opacity={0.5} text="center">
                    {t("meteo.wind.source")}
                </UI.Typo.Text>
            </UI.YStack>
        </UI.ScreenWrapper>
    );
};

export default observer(Wind);
