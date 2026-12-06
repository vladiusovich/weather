import React from "react";
import { useTranslation } from "react-i18next";
import UI from "@shared/components/ui";
import FactorValueRow from "@shared/components/weatherFactor/FactorValueRow";
import { formatConcentration, PollutantDay } from "../utils/airQuality.utils";

type Props = {
    pollutants: PollutantDay[];
};

/**
 * The day's pollutants against the WHO guidelines; a value above its guideline is amber:
 * Against WHO guidelines, µg/m³
 * Fine particles PM2.5                       21
 * 24-hour mean, guideline 15
 */
const PollutantGuidelineRows: React.FC<Props> = ({ pollutants }) => {
    const { t } = useTranslation();

    if (!pollutants.length) {
        return null;
    }

    return (
        <UI.YStack gap="$2">
            <UI.Typo.Text fontSize="$2" opacity={0.7}>{t("meteo.airQuality.who.title")}</UI.Typo.Text>
            {pollutants.map(p => (
                <FactorValueRow
                    key={p.pollutant}
                    label={t(`meteo.airQuality.pollutantNames.${p.pollutant}`)}
                    detail={t(`meteo.airQuality.who.${p.averaging}`, { value: p.guideline })}
                    value={formatConcentration(p.value)}
                    level={p.exceeds ? "moderate" : null}
                />
            ))}
        </UI.YStack>
    );
};

export default PollutantGuidelineRows;
