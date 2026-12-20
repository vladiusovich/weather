import React from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { Gauge } from "@shared/components/icons";
import UI from "@shared/components/ui";
import usePressure from "../hooks/usePressure";
import { formatPressure } from "@utils/pressureUnits.helper";
import FactorCard from "@shared/components/weatherFactor/FactorCard";
import PressureDayRow from "./PressureDayRow";

/**
 * Card on the weather screen; opens the pressure screen on press. Hidden while there is no data.
 * ┌─────────────────────────────────────────┐
 * │ ◔ Pressure                 758 mm Hg  › │
 * │ Today     ● Calm           −1.2 in 24 h │
 * │ Tomorrow  ● Strong change   −4.6 in 3 h │
 * └─────────────────────────────────────────┘
 */
const PressureCard: React.FC = () => {
    const { t } = useTranslation();
    const { current, outlook, unit } = usePressure();

    if (!current) {
        return null;
    }

    return (
        <FactorCard
            href="/pressure"
            icon={<Gauge size={20} strokeWidth={1.5} />}
            title={t("meteo.pressure.title")}
            value={(
                <>
                    <UI.Typo.Text fontSize="3" fontWeight="600">{formatPressure(current.value, unit)}</UI.Typo.Text>
                    <UI.Typo.Text fontSize="1" opacity={0.7}>{t(`meteo.pressure.unit.${unit}`)}</UI.Typo.Text>
                </>
            )}
        >
            <PressureDayRow label={t("meteo.pressure.today")} day={outlook.today} unit={unit} />
            <PressureDayRow label={t("meteo.pressure.tomorrow")} day={outlook.tomorrow} unit={unit} />
        </FactorCard>
    );
};

export default observer(PressureCard);
