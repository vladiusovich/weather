import { useTranslation } from "react-i18next";
import { toBlowingTo, toCompassPoint } from "@utils/wind.helper";
import { DayWind } from "../utils/wind.utils";

/** Wind values as texts in the app's language */
const useWindFormat = () => {
    const { t } = useTranslation();

    return {
        /** 5.2 -> "5 m/s" */
        speed: (value: number) => t("meteo.wind.speed", { value: Math.round(value) }),
        /** "3–10", or "3" when both ends round to the same number */
        range: ({ speed }: DayWind) => {
            const from = Math.round(speed.min);
            const to = Math.round(speed.max);
            return from === to ? `${to}` : `${from}–${to}`;
        },
        /** "NW" */
        point: (from: number) => t(`meteo.wind.points.${toCompassPoint(from)}`),
        /** "North-west wind"; "Calm" without a direction */
        from: (from: number | null) =>
            (from === null ? t("meteo.wind.calm") : t(`meteo.wind.from.${toCompassPoint(from)}`)),
        /** "blowing to the south-east" */
        to: (from: number) => t(`meteo.wind.to.${toCompassPoint(toBlowingTo(from))}`),
    };
};

export default useWindFormat;
