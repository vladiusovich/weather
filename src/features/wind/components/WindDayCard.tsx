import React from "react";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import UI from "@shared/components/ui";
import WindArrow from "@shared/components/windArrow/WindArrow";
import { TIME_FORMAT } from "@utils/datetime.helper";
import useWindFormat from "../hooks/useWindFormat";
import { DayWind } from "../utils/wind.utils";

type Props = {
    title: string;
    day: DayWind | null;
};

/**
 * Tomorrow       ➤ W
 * 3–10 m/s
 * Gusts up to 17 m/s
 * around 12:00
 */
const WindDayCard: React.FC<Props> = ({ title, day }) => {
    const { t } = useTranslation();
    const format = useWindFormat();

    return (
        <UI.Paper flex={1} gap="2">
            <UI.XStack gap="2" items="center" justify="space-between">
                <UI.Typo.Text fontSize="2" fontWeight="600">{title}</UI.Typo.Text>
                {day && day.direction !== null && (
                    <UI.XStack gap="1" items="center">
                        <WindArrow from={day.direction} size={16} />
                        <UI.Typo.Text fontSize="1" color="textMuted">{format.point(day.direction)}</UI.Typo.Text>
                    </UI.XStack>
                )}
            </UI.XStack>

            {day ? (
                <UI.XStack gap="1" items="baseline">
                    <UI.Typo.Text fontSize="6" fontWeight="600">{format.range(day)}</UI.Typo.Text>
                    <UI.Typo.Text fontSize="1" color="textMuted">{t("meteo.wind.unit")}</UI.Typo.Text>
                </UI.XStack>
            ) : (
                <UI.Typo.Text fontSize="1" opacity={0.5}>{t("meteo.pressure.noData")}</UI.Typo.Text>
            )}

            {day?.gust && (
                <UI.YStack>
                    <UI.Typo.Text fontSize="1" color="textMuted">
                        {t("meteo.wind.dayGusts", { value: format.speed(day.gust.value) })}
                    </UI.Typo.Text>
                    <UI.Typo.Text fontSize="1" color="textMuted">
                        {t("meteo.wind.around", { time: dayjs(day.gust.time).format(TIME_FORMAT) })}
                    </UI.Typo.Text>
                </UI.YStack>
            )}
        </UI.Paper>
    );
};

export default WindDayCard;
