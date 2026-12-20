import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import { Clock3 } from "@shared/components/icons";
import useAppContext from "@hooks/useAppContext";
import { getNow, isSameHour } from "@utils/datetime.helper";
import { getWindDirection } from "@utils/wind.helper";
import ScrollableForecast from "../scrollableForecast/ScrollableForecast";
import ForecastItem from "../scrollableForecast/ForecastItem";

const HourlyForecast: React.FC = () => {
    const { t } = useTranslation();
    const { appStore } = useAppContext();

    const hourly = appStore.weather.weatherData.hourly;
    const now = getNow();

    return (
        <ScrollableForecast
            header={t("meteo.hourly.hourlyForecast.title")}
            headerIcon={<Clock3 size={16} />}
            hint={t("meteo.hourly.hourlyForecast.hint")}
        >
            {hourly.map((i) => (
                <ForecastItem
                    key={i.time}
                    current={isSameHour(now, i.time)}
                    time={i.time}
                    labelVariant="time"
                    weatherCode={i.weatherCode}
                    temperature={i.temperature2m}
                    secondaryTemperature={i.apparentTemperature}
                    precipitation={i.precipitationProbability}
                    windSpeed={i.windSpeed10m}
                    windDirection={getWindDirection(i.windSpeed10m, i.windDirection10m)}
                />
            ))}
        </ScrollableForecast>
    );
};

export default observer(HourlyForecast);
