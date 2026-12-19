import React from "react";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import UI from "@shared/components/ui";

interface DayHeaderProps {
    /** Local day, "YYYY-MM-DD" */
    dayKey: string;
}

// creating an Intl formatter is costly, and every sticky header needs one: reuse them
const formatters = new Map<string, Intl.DateTimeFormat>();

const getFormatter = (language: string, withYear: boolean) => {
    const cacheKey = `${language}|${withYear}`;
    let formatter = formatters.get(cacheKey);
    if (!formatter) {
        formatter = new Intl.DateTimeFormat(language, {
            weekday: "short",
            day: "numeric",
            month: "long",
            ...(withYear ? { year: "numeric" } : {}),
        });
        formatters.set(cacheKey, formatter);
    }
    return formatter;
};

const formatDay = (day: dayjs.Dayjs, language: string): string => {
    const withYear = day.year() !== dayjs().year();
    try {
        return getFormatter(language, withYear).format(day.toDate());
    } catch {
        // engines without full Intl support
        return day.format(withYear ? "DD.MM.YYYY" : "DD.MM");
    }
};

const DayHeader: React.FC<DayHeaderProps> = ({ dayKey }) => {
    const { t, i18n } = useTranslation();
    const day = dayjs(dayKey);

    let title: string;
    if (!day.isValid()) {
        title = "—";
    } else if (day.isSame(dayjs(), "day")) {
        title = t("screens.diary.today");
    } else if (day.isSame(dayjs().subtract(1, "day"), "day")) {
        title = t("screens.diary.yesterday");
    } else {
        title = formatDay(day, i18n.language);
    }

    return (
        // opaque background: the sticky header must hide the cards scrolling beneath it
        <UI.View bg="background" pt="3" pb="2">
            <UI.Typo.Text
                fontSize="3"
                fontWeight="700"
                color="textSecondary"
                textTransform="capitalize"
            >
                {title}
            </UI.Typo.Text>
        </UI.View>
    );
};

export default React.memo(DayHeader);
