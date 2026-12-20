import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { RatedFactor } from "@domain/factors/dayIndex";
import { getMainChange } from "@domain/factors/pressure";
import { formatKp } from "@utils/kp.helper";
import { formatPollen } from "@utils/pollen.helper";
import { formatPressureDelta, getPressureUnit } from "@utils/pressureUnits.helper";
import { formatTemperature, formatTemperatureDelta } from "@utils/temperature.helper";
import { DayFactors } from "../utils/weatherLoad.utils";

/** The figure behind a factor's level, e.g. "−6.2 mm Hg in 24 h"; null without data */
const useFactorDetail = () => {
    const { t, i18n } = useTranslation();
    const unit = getPressureUnit(i18n.language);

    return useCallback((factor: RatedFactor, factors: DayFactors): string | null => {
        switch (factor) {
            case "pressure": {
                const main = getMainChange(factors.pressure);
                return main && [
                    formatPressureDelta(main.change.delta, unit),
                    t(`meteo.pressure.unit.${unit}`),
                    t(`meteo.pressure.window.${main.window}`),
                ].join(" ");
            }
            case "temperature": {
                const { delta } = factors.temperature;
                return delta === null ? null : `${formatTemperatureDelta(delta)} ${t("meteo.weatherLoad.vsDayBefore")}`;
            }
            case "humidity": {
                const { summary } = factors.humidity;
                return summary && t("meteo.humidity.dewPointUpTo", { value: formatTemperature(summary.max) });
            }
            case "geoMagnetic": {
                const { maxKp, stormLevel } = factors.geoMagnetic;
                if (maxKp === null) return null;

                const kp = t("meteo.weatherLoad.kpUpTo", { value: formatKp(maxKp) });
                return stormLevel ? `${t(`meteo.geo.levels.g${stormLevel}`)} · ${kp}` : kp;
            }
            case "airQuality": {
                const summary = factors.airQuality?.summary;
                return summary ? t("meteo.airQuality.indexUpTo", { value: Math.round(summary.max) }) : null;
            }
            case "pollen": {
                const pollen = factors.pollen;
                if (!pollen?.hasData) return null;

                return pollen.main
                    ? t("meteo.pollen.cardDetail", {
                        type: t(`meteo.pollen.types.${pollen.main.type}`),
                        value: formatPollen(pollen.main.mean),
                    })
                    : t("meteo.weatherLoad.noPollen");
            }
        }
    }, [t, unit]);
};

export default useFactorDetail;
