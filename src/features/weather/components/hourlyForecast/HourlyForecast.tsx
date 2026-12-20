import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import { Clock3 } from "@shared/components/icons";
import useAppContext from "@hooks/useAppContext";
import { useNow } from "@hooks/useNow";
import { getWindDirection } from "@utils/wind.helper";
import ScrollableForecast from "../scrollableForecast/ScrollableForecast";
import ForecastItem from "../scrollableForecast/ForecastItem";
import { getHourStart, getUpcomingHours } from "../../utils/upcomingHours.utils";

const HourlyForecast: React.FC = () => {
    const { t } = useTranslation();
    const { appStore } = useAppContext();

    const hourly = appStore.weather.weatherData.data?.hourly;
    // the strip changes only with the data or the hour
    const hourStart = getHourStart(useNow(60_000).valueOf());
    const hours = useMemo(() => getUpcomingHours(hourly, hourStart), [hourly, hourStart]);

    if (hours.length === 0) return null;

    return (
        <ScrollableForecast
            header={t("meteo.hourly.hourlyForecast.title")}
            headerIcon={<Clock3 size={16} />}
            hint={t("meteo.hourly.hourlyForecast.hint")}
        >
            {hours.map((i) => (
                <ForecastItem
                    key={i.time}
                    current={i.isCurrent}
                    time={i.time}
                    labelVariant="time"
                    weatherCode={i.weatherCode}
                    temperature={i.temperature}
                    secondaryTemperature={i.apparentTemperature}
                    precipitation={i.precipitationProbability}
                    windSpeed={i.windSpeed}
                    windDirection={getWindDirection(i.windSpeed, i.windDirection)}
                />
            ))}
        </ScrollableForecast>
    );
};

export default observer(HourlyForecast);
