import { observer } from "mobx-react-lite";
import useAppContext from "@hooks/useAppContext";
import CurrentTemperatureCard from "./currentTemperatureCard/CurrentTemperatureCard";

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
    const today = appStore.weather.weatherData?.daily[0];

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
