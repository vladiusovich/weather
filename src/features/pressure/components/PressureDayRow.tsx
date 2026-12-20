import React from "react";
import { useTranslation } from "react-i18next";
import { DayPressure } from "@domain/factors/pressure";
import { getMainChange } from "../utils/pressure.utils";
import { formatPressureDelta, PressureUnit } from "../utils/pressureUnits";
import FactorDayRow from "@shared/components/weatherFactor/FactorDayRow";

type Props = {
    label: string;
    day: DayPressure;
    unit: PressureUnit;
};

/**
 * Today   ● Moderate change   −4.1 in 24 h
 */
const PressureDayRow: React.FC<Props> = ({ label, day, unit }) => {
    const { t } = useTranslation();
    const main = getMainChange(day);

    return (
        <FactorDayRow
            label={label}
            level={day.level}
            levelLabel={day.level ? t(`meteo.pressure.levels.${day.level}`) : null}
            detail={main
                ? `${formatPressureDelta(main.change.delta, unit)} ${t(`meteo.pressure.window.${main.window}`)}`
                : undefined}
        />
    );
};

export default PressureDayRow;
