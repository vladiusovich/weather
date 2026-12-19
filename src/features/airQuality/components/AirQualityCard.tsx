import React from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { Haze } from "@shared/components/icons";
import UI from "@shared/components/ui";
import useAirQuality from "../hooks/useAirQuality";
import { DayAirQuality, formatAqi } from "../utils/airQuality.utils";
import { EAQI_CATEGORY_COLORS } from "../utils/eaqiColors";
import FactorCard from "@shared/components/weatherFactor/FactorCard";
import FactorDayRow from "@shared/components/weatherFactor/FactorDayRow";

/**
 * Card on the weather screen; opens the air quality screen on press. Hidden while there is no data.
 * ┌──────────────────────────────────────────────┐
 * │ ≋ Air quality                     38 Fair  › │
 * │ Today     ● Moderate       up to 52 · PM2.5   │
 * │ Tomorrow  ● Fair           up to 35 · NO₂     │
 * └──────────────────────────────────────────────┘
 */
const AirQualityCard: React.FC = () => {
    const { t } = useTranslation();
    const { current, outlook } = useAirQuality();

    if (!current) {
        return null;
    }

    const row = (label: string, day: DayAirQuality) => {
        const upTo = day.aqi ? t("meteo.airQuality.upTo", { value: formatAqi(day.aqi.max) }) : undefined;
        return (
            <FactorDayRow
                label={label}
                level={day.level}
                levelLabel={day.category ? t(`meteo.airQuality.categories.${day.category}`) : null}
                detail={upTo && day.dominant
                    ? `${upTo} · ${t(`meteo.airQuality.pollutants.${day.dominant}`)}`
                    : upTo}
            />
        );
    };

    return (
        <FactorCard
            href="/airQuality"
            icon={<Haze size={20} strokeWidth={1.5} />}
            title={t("meteo.airQuality.title")}
            value={(
                <UI.XStack gap="$1.5" items="baseline">
                    <UI.Typo.Text fontSize="$5" fontWeight="600" color={EAQI_CATEGORY_COLORS[current.category]}>
                        {formatAqi(current.aqi)}
                    </UI.Typo.Text>
                    <UI.Typo.Text fontSize="$2" opacity={0.7}>
                        {t(`meteo.airQuality.categories.${current.category}`)}
                    </UI.Typo.Text>
                </UI.XStack>
            )}
        >
            {row(t("meteo.pressure.today"), outlook.today)}
            {row(t("meteo.pressure.tomorrow"), outlook.tomorrow)}
        </FactorCard>
    );
};

export default observer(AirQualityCard);
