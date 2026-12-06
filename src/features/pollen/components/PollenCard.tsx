import React from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { Flower2 } from "@tamagui/lucide-icons-2";
import UI from "@shared/components/ui";
import usePollen from "../hooks/usePollen";
import { DayPollen, formatPollen } from "../utils/pollen.utils";
import FactorCard from "@shared/components/weatherFactor/FactorCard";
import FactorDayRow from "@shared/components/weatherFactor/FactorDayRow";

/**
 * Card on the weather screen; opens the pollen screen on press.
 * Hidden without data, e.g. outside Europe, where there is no pollen forecast.
 * ┌──────────────────────────────────────────────┐
 * │ ✿ Pollen                            Birch  › │
 * │ Today     ● High             Birch, 120/m³    │
 * │ Tomorrow  ● Moderate         Birch, 45/m³     │
 * └──────────────────────────────────────────────┘
 */
const PollenCard: React.FC = () => {
    const { t } = useTranslation();
    const { hasData, outlook } = usePollen();

    if (!hasData) {
        return null;
    }

    const row = (label: string, day: DayPollen) => (
        <FactorDayRow
            label={label}
            level={day.level}
            levelLabel={day.level ? t(`meteo.pollen.levels.${day.level}`) : null}
            detail={day.main
                ? t("meteo.pollen.cardDetail", {
                    type: t(`meteo.pollen.types.${day.main.type}`),
                    value: formatPollen(day.main.mean),
                })
                : day.level ? t("meteo.pollen.none") : undefined}
        />
    );

    const main = outlook.today.main;

    return (
        <FactorCard
            href="/pollen"
            icon={<Flower2 size="$1" strokeWidth={1.5} />}
            title={t("meteo.pollen.title")}
            value={main && main.level !== "calm"
                ? <UI.Typo.Text fontSize="$3" fontWeight="600">{t(`meteo.pollen.types.${main.type}`)}</UI.Typo.Text>
                : null}
        >
            {row(t("meteo.pressure.today"), outlook.today)}
            {row(t("meteo.pressure.tomorrow"), outlook.tomorrow)}
        </FactorCard>
    );
};

export default observer(PollenCard);
