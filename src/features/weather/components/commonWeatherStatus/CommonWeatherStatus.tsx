import { observer } from "mobx-react-lite";
import useAppContext from "@hooks/useAppContext";
import { useNow } from "@hooks/useNow";
import CurrentTemperatureCard from "./currentTemperatureCard/CurrentTemperatureCard";
import { findToday } from "../../utils/today.utils";

/**
 * Layout:
 * ┌──────────────────────────────┐
 * │ 12°                     ☁    │  hero card, full width
 * │ Cloudy                       │
 * │ Feels like 10° Max 14° Min 8°│
 * └──────────────────────────────┘
 */
const CurrentWeatherStatus: React.FC = () => {
    const { appStore } = useAppContext();
    const current = appStore.weather.weatherData?.current ?? {};
    const today = findToday(appStore.weather.weatherData.daily, useNow(60_000));

    return (
        <CurrentTemperatureCard
            temperature={current.temperature2m}
            apparentTemperature={current.apparentTemperature}
            weatherCode={current.weatherCode}
            max={today?.temperature2mMax}
            min={today?.temperature2mMin}
        />
    );
};

export default observer(CurrentWeatherStatus);
