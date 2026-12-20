import React from "react";
import { useTranslation } from "react-i18next";
import { formatTemperatureDelta } from "@utils/temperature.helper";
import { DayTemperature } from "@domain/factors/temperature";
import useTemperatureLevelLabel from "../hooks/useTemperatureLevelLabel";
import FactorDayRow from "@shared/components/weatherFactor/FactorDayRow";

type Props = {
    label: string;
    day: DayTemperature;
};

/**
 * Today   ● Noticeable cooling   −6.4° vs day before
 */
const TemperatureDayRow: React.FC<Props> = ({ label, day }) => {
    const { t } = useTranslation();
    const levelLabel = useTemperatureLevelLabel()(day);

    return (
        <FactorDayRow
            label={label}
            level={day.level}
            levelLabel={levelLabel}
            detail={day.delta !== null
                ? `${formatTemperatureDelta(day.delta)} ${t("meteo.temperature.vsPreviousDay")}`
                : undefined}
        />
    );
};

export default TemperatureDayRow;
