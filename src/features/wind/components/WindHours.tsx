import React from "react";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import UI from "@shared/components/ui";
import { TIME_FORMAT } from "@utils/datetime.helper";
import { WindHour } from "../utils/wind.utils";
import WindHourItem from "./WindHourItem";

type Props = {
    /** From the current hour to the end of tomorrow */
    hours: WindHour[];
    selectedTime: number;
    onSelect: (time: number) => void;
};

/** Bars of a light breeze should stay low, so the scale never ends below this speed, m/s */
const MIN_SCALE_SPEED = 10;

const LegendItem: React.FC<{ label: string; opacity?: number }> = ({ label, opacity = 1 }) => (
    <UI.XStack gap="1" items="center">
        <UI.View w="2" h="2" rounded="1" bg="accentIcon" opacity={opacity} />
        <UI.Typo.Text fontSize="1" color="textMuted">{label}</UI.Typo.Text>
    </UI.XStack>
);

/** Hour by hour strip with the direction, speed and gusts; a press picks the hour for the compass */
const WindHours: React.FC<Props> = ({ hours, selectedTime, onSelect }) => {
    const { t } = useTranslation();
    const maxSpeed = Math.max(MIN_SCALE_SPEED, ...hours.map(h => Math.max(h.speed, h.gust ?? 0)));

    return (
        <UI.Paper px={0} py="3" gap="2">
            <UI.XStack gap="2" px="4" items="center" justify="space-between">
                <UI.Typo.Text flex={1} fontSize="2" fontWeight="600">{t("meteo.wind.byHours")}</UI.Typo.Text>
                <UI.XStack gap="3">
                    <LegendItem label={t("meteo.wind.legend.speed")} />
                    <LegendItem label={t("meteo.wind.legend.gusts")} opacity={0.3} />
                </UI.XStack>
            </UI.XStack>

            <UI.ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <UI.XStack gap="1" px="4">
                    {hours.map((hour, i) => {
                        const time = dayjs(hour.time);
                        const isNewDay = i > 0 && !time.isSame(hours[i - 1].time, "day");
                        let label = time.format(TIME_FORMAT);
                        if (i === 0) label = t("meteo.pressure.now");
                        // midnight shows where the next day starts; a short name fits the narrow column
                        if (isNewDay) label = t(`meteo.daysOfWeekShort.${time.format("ddd")}`);

                        return (
                            <WindHourItem
                                key={hour.time}
                                hour={hour}
                                label={label}
                                maxSpeed={maxSpeed}
                                selected={hour.time === selectedTime}
                                onSelect={onSelect}
                            />
                        );
                    })}
                </UI.XStack>
            </UI.ScrollView>
        </UI.Paper>
    );
};

export default WindHours;
