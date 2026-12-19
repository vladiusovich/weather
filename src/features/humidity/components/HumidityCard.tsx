import React from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { Droplets } from "@shared/components/icons";
import UI from "@shared/components/ui";
import useHumidity from "../hooks/useHumidity";
import { DayHumidity, formatHumidity } from "../utils/humidity.utils";
import { formatTemperature } from "@utils/temperature.helper";
import FactorCard from "@shared/components/weatherFactor/FactorCard";
import FactorDayRow from "@shared/components/weatherFactor/FactorDayRow";

/**
 * Card on the weather screen; opens the humidity screen on press. Hidden while there is no data.
 * ┌──────────────────────────────────────────────┐
 * │ 💧 Humidity and mugginess              91%  › │
 * │ Today     ● Not muggy     dew point up to −1° │
 * │ Tomorrow  ● Muggy         dew point up to 22° │
 * └──────────────────────────────────────────────┘
 */
const HumidityCard: React.FC = () => {
    const { t } = useTranslation();
    const { current, outlook } = useHumidity();

    if (!current) {
        return null;
    }

    const row = (label: string, day: DayHumidity) => (
        <FactorDayRow
            label={label}
            level={day.level}
            levelLabel={day.level ? t(`meteo.humidity.levels.${day.level}`) : null}
            detail={day.dewPoint
                ? t("meteo.humidity.dewPointUpTo", { value: formatTemperature(day.dewPoint.max) })
                : undefined}
        />
    );

    return (
        <FactorCard
            href="/humidity"
            icon={<Droplets size={20} strokeWidth={1.5} />}
            title={t("meteo.humidity.title")}
            value={<UI.Typo.Text fontSize="$5" fontWeight="600">{formatHumidity(current.humidity)}</UI.Typo.Text>}
        >
            {row(t("meteo.pressure.today"), outlook.today)}
            {row(t("meteo.pressure.tomorrow"), outlook.tomorrow)}
        </FactorCard>
    );
};

export default observer(HumidityCard);
