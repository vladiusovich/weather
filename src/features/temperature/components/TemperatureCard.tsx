import React from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { Thermometer } from "@shared/components/icons";
import UI from "@shared/components/ui";
import useTemperature from "../hooks/useTemperature";
import { formatTemperature } from "@utils/temperature.helper";
import FactorCard from "@shared/components/weatherFactor/FactorCard";
import TemperatureDayRow from "./TemperatureDayRow";

/**
 * Card on the weather screen; opens the temperature screen on press. Hidden while there is no data.
 * ┌─────────────────────────────────────────────────────┐
 * │ 🌡 Temperature swings                         −2°  › │
 * │ Today     ● Calm                −1.3° vs day before │
 * │ Tomorrow  ● Noticeable cooling  −6.4° vs day before │
 * └─────────────────────────────────────────────────────┘
 */
const TemperatureCard: React.FC = () => {
    const { t } = useTranslation();
    const { current, outlook } = useTemperature();

    if (!current) {
        return null;
    }

    return (
        <FactorCard
            href="/temperature"
            icon={<Thermometer size={20} strokeWidth={1.5} />}
            title={t("meteo.temperature.title")}
            value={<UI.Typo.Text fontSize="$5" fontWeight="600">{formatTemperature(current.value)}</UI.Typo.Text>}
        >
            <TemperatureDayRow label={t("meteo.pressure.today")} day={outlook.today} />
            <TemperatureDayRow label={t("meteo.pressure.tomorrow")} day={outlook.tomorrow} />
        </FactorCard>
    );
};

export default observer(TemperatureCard);
