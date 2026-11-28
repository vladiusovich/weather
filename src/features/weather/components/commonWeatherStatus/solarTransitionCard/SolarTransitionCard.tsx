import { observer } from "mobx-react-lite";
import { useRouter } from "expo-router";
import { Sunrise, Sunset } from "@tamagui/lucide-icons";
import useAppContext from "@hooks/useAppContext";
import Format from "src/shared/components/format";
import UI from "src/shared/components/ui";

const SolarTransitionCard: React.FC = () => {
    const { appStore } = useAppContext();
    const router = useRouter();

    const today = appStore.weather.weatherData.daily[0];
    if (!today) {
        return null;
    }

    const onPress = () => {
        router.push("/solarTransition");
    };

    return (
        <UI.Paper
            flex={1}
            p="$3"
            minH={104}
            gap="$2"
            justify="center"
            items="center"
            onPress={onPress}
            pressStyle={{ opacity: 0.7 }}
        >
            <UI.XStack gap="$2" items="center">
                <Sunrise size={20} strokeWidth={1.5} />
                <Format.Date fontSize="$4" fontWeight="600" variant="time" value={today.sunrise as string} />
            </UI.XStack>
            <UI.XStack gap="$2" items="center">
                <Sunset size={20} strokeWidth={1.5} />
                <Format.Date fontSize="$4" fontWeight="600" variant="time" value={today.sunset as string} />
            </UI.XStack>
        </UI.Paper>
    );
};

export default observer(SolarTransitionCard);
