import React from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { Wind } from "@shared/components/icons";
import UI from "@shared/components/ui";
import FactorCard from "@shared/components/weatherFactor/FactorCard";
import WindArrow from "@shared/components/windArrow/WindArrow";
import useWind from "../hooks/useWind";
import useWindFormat from "../hooks/useWindFormat";
import { DayWind } from "../utils/wind.utils";

/**
 * Card on the weather screen; opens the wind screen on press. Hidden while there is no data.
 * Plain figures without a level: the app doesn't judge how a person feels the wind.
 * ┌─────────────────────────────────────────┐
 * │ ≋ Wind                    ➤ NW, 5 m/s  › │
 * │ Today     2–6 m/s     gusts up to 11 m/s │
 * │ Tomorrow  3–10 m/s    gusts up to 17 m/s │
 * └─────────────────────────────────────────┘
 */
const WindCard: React.FC = () => {
    const { t } = useTranslation();
    const { current, today, tomorrow } = useWind();
    const format = useWindFormat();

    if (!current) {
        return null;
    }

    const row = (label: string, day: DayWind | null) => (
        <UI.XStack gap="2" items="center">
            <UI.Typo.Text w="20" fontSize="1" opacity={0.7} numberOfLines={1}>{label}</UI.Typo.Text>
            {day ? (
                <UI.Typo.Text flex={1} fontSize="1" fontWeight="600" numberOfLines={1}>
                    {t("meteo.wind.speed", { value: format.range(day) })}
                </UI.Typo.Text>
            ) : (
                <UI.Typo.Text flex={1} fontSize="1" opacity={0.5}>{t("meteo.pressure.noData")}</UI.Typo.Text>
            )}
            {day?.gust && (
                <UI.Typo.Text fontSize="1" opacity={0.7}>
                    {t("meteo.wind.gustsUpTo", { value: format.speed(day.gust.value) })}
                </UI.Typo.Text>
            )}
        </UI.XStack>
    );

    return (
        <FactorCard
            href="/wind"
            icon={<Wind size={20} strokeWidth={1.5} />}
            title={t("meteo.wind.title")}
            value={
                <UI.XStack gap="2" items="center">
                    {current.direction !== null && <WindArrow from={current.direction} size={18} />}
                    <UI.Typo.Text fontSize="3" fontWeight="600">
                        {current.direction !== null && `${format.point(current.direction)}, `}
                        {format.speed(current.speed)}
                    </UI.Typo.Text>
                </UI.XStack>
            }
        >
            {row(t("meteo.pressure.today"), today)}
            {row(t("meteo.pressure.tomorrow"), tomorrow)}
        </FactorCard>
    );
};

export default observer(WindCard);
