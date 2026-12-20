import { useTranslation } from "react-i18next";
import { DayTemperature } from "@domain/factors/temperature";
import { getTemperatureDirection } from "../utils/temperature.utils";

/** A function giving "Sharp cold snap" for a day's level and the sign of its change; calm has one wording */
const useTemperatureLevelLabel = () => {
    const { t } = useTranslation();
    return (day: DayTemperature): string | null => {
        if (day.level === null || day.delta === null) return null;
        const direction = getTemperatureDirection(day.delta);
        if (day.level === "calm" || direction === null) return t("meteo.temperature.levels.calm");
        return t(`meteo.temperature.levels.${day.level}.${direction}`);
    };
};

export default useTemperatureLevelLabel;
