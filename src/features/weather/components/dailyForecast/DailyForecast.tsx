import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import { Calendar } from "@shared/components/icons";
import useAppContext from "@hooks/useAppContext";
import { useNow } from "@hooks/useNow";
import { findToday } from "../../utils/today.utils";
import ScrollableForecast from "../scrollableForecast/ScrollableForecast";
import ForecastItem from "../scrollableForecast/ForecastItem";

const DailyForecast: React.FC = () => {
    const { t } = useTranslation();
    const { appStore } = useAppContext();

    const daily = appStore.weather.weatherData.daily;
    const today = findToday(daily, useNow(60_000));

    return (
        <ScrollableForecast
            header={t("meteo.daily.nDayForecast.title")}
            headerIcon={<Calendar size={16} />}
        >
            {daily.map((i) => (
                <ForecastItem
                    key={i.time}
                    current={i.time === today?.time}
                    time={i.time}
                    labelVariant="dayOfWeek"
                    weatherCode={i.weatherCode}
                    temperature={i.temperature2mMax}
                    secondaryTemperature={i.temperature2mMin}
                    precipitation={i.precipitationProbabilityMean}
                />
            ))}
        </ScrollableForecast>
    );
};

export default observer(DailyForecast);
