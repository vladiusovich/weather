import { observer } from "mobx-react-lite";
import UI from "@shared/components/ui";
import useAppContext from "@hooks/useAppContext";
import SolarTransitionCard from "./solarTransitionCard/SolarTransitionCard";
import HumidityCard from "./humidityCard/HumidityCard";
import KIndexCard from "./KIndexCard/KIndexCard";
import CurrentTemperatureCard from "./currentTemperatureCard/CurrentTemperatureCard";
import LocationStatus from "../locationStatus/LocationStatus";

/**
 * Layout:
 *  📍 Berlin, Germany               detected place
 * ┌──────────────────────────────┐
 * │ 12°                     ☁    │  hero card, full width
 * │ Cloudy                       │
 * │ Feels like 10° Max 14° Min 8°│
 * └──────────────────────────────┘
 * ┌────────┐ ┌────────┐ ┌────────┐
 * │  💧    │ │  🧲    │ │ ☀ 07:12│  equal tiles
 * │  85%   │ │  3 Kp  │ │ ☾ 16:40│
 * └────────┘ └────────┘ └────────┘
 */
const CurrentWeatherStatus: React.FC = () => {
    const { appStore } = useAppContext();
    const current = appStore.weather.weatherData?.current ?? {};
    const today = appStore.weather.weatherData?.daily[0];

    return (
        <UI.YStack gap="$2">
            <LocationStatus />
            <CurrentTemperatureCard
                temperature={current.temperature2m}
                apparentTemperature={current.apparentTemperature}
                weatherCode={current.weatherCode}
                max={today?.temperature2mMax}
                min={today?.temperature2mMin}
            />
            <UI.XStack gap="$2" items="stretch">
                <HumidityCard value={current.relativeHumidity2m} />
                <KIndexCard />
                <SolarTransitionCard />
            </UI.XStack>
        </UI.YStack>
    );
};

export default observer(CurrentWeatherStatus);
