import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import { Calendar } from "@tamagui/lucide-icons";
import useAppContext from "@hooks/useAppContext";
import Format from "src/shared/components/format";
import { isSameDay, getNow } from "@utils/datetime.helper";
import ScrollableForecast from "../scrollableForecast/ScrollableForecast";
import ForecastItem from "../scrollableForecast/ForecastItem";

const DailyForecast: React.FC = () => {
    const { t } = useTranslation();
    const { appStore } = useAppContext();

    const daily = appStore.weather.weatherData.daily;
    const now = getNow();

    return (
        <ScrollableForecast
            header={t("meteo.daily.nDayForecast.title")}
            headerIcon={<Calendar size={16} />}
        >
            {daily.map((i) => (
                <ForecastItem
                    key={i.time}
                    current={isSameDay(now, i.time)}
                    label={<Format.Date fontSize="$2" variant="dayOfWeek" value={i.time} asDayOfWeek />}
                    icon={<Format.WmoIcon size={26} strokeWidth={1.5} value={i.weatherCode} />}
                    value={<Format.Temp fontSize="$5" fontWeight="600" value={i.temperature2mMax} />}
                    secondary={<Format.Temp fontSize="$2" opacity={0.7} value={i.temperature2mMin} />}
                    precipitation={i.precipitationProbabilityMean}
                />
            ))}
        </ScrollableForecast>
    );
};

export default observer(DailyForecast);
