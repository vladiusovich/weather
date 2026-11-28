import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import { Clock3 } from "@tamagui/lucide-icons";
import useAppContext from "@hooks/useAppContext";
import Format from "src/shared/components/format";
import { getNow, isSameHour } from "@utils/datetime.helper";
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
        >
            {hourly.map((i) => (
                <ForecastItem
                    key={i.time}
                    current={isSameHour(now, i.time)}
                    label={<Format.Date fontSize="$2" variant="time" value={i.time} />}
                    icon={<Format.WmoIcon size={26} strokeWidth={1.5} value={i.weatherCode} />}
                    value={<Format.Temp fontSize="$5" fontWeight="600" value={i.temperature2m} />}
                    secondary={<Format.Humidity fontSize="$1" opacity={0.7} value={i.relativeHumidity2m} />}
                    precipitation={i.precipitationProbability}
                />
            ))}
        </ScrollableForecast>
    );
};

export default observer(HourlyForecast);
