import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { getDayOfWeek } from "@utils/datetime.helper";

/** "Today", "Tomorrow", then the weekday; `index` counts days from today */
const useDayTitle = () => {
    const { t } = useTranslation();

    return useCallback((day: string, index: number): string => {
        if (index === 0) return t("meteo.pressure.today");
        if (index === 1) return t("meteo.pressure.tomorrow");

        const dow = getDayOfWeek(day);
        return dow ? t(`meteo.daysOfWeek.${dow}`) : day;
    }, [t]);
};

export default useDayTitle;
