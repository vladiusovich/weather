import React from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import useAppContext from "@hooks/useAppContext";
import { useNow } from "@hooks/useNow";
import UI from "@shared/components/ui";
import { formatUpdatedAt } from "../../utils/updatedAt.utils";

/** The last refresh failed: the forecast below is an earlier one. Hidden otherwise */
const StaleForecastNotice: React.FC = () => {
    const { t } = useTranslation();
    const { weatherData } = useAppContext().appStore.weather;
    const now = useNow(60_000);

    if (!weatherData.error || weatherData.updatedAt === null) return null;

    return (
        <UI.Typo.Text
            color="red-10"
            text="center"
            fontSize="1"
            accessibilityLiveRegion="polite"
        >
            {t("meteo.errors.data.stale", { time: formatUpdatedAt(weatherData.updatedAt, now) })}
        </UI.Typo.Text>
    );
};

export default observer(StaleForecastNotice);
