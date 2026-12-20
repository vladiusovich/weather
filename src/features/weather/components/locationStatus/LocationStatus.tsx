import { observer } from "mobx-react-lite";
import { MapPin } from "@shared/components/icons";
import UI from "@shared/components/ui";
import useAppContext from "@hooks/useAppContext";
import { formatCoords } from "../../utils/locationName.utils";

/** The detected place: its name, or coordinates while/if the name is unknown */
const LocationStatus: React.FC = () => {
    const { appStore } = useAppContext();
    const { currentLocation, locationName } = appStore.weather.weatherSettings;

    if (!currentLocation) return null;

    return (
        <UI.XStack gap="1-5" items="center" px="2">
            <MapPin size={16} strokeWidth={1.75} style={{ opacity: 0.7 }} />
            <UI.Typo.Text fontSize="1" fontWeight="600" numberOfLines={1}>
                {locationName ?? formatCoords(currentLocation)}
            </UI.Typo.Text>
        </UI.XStack>
    );
};

export default observer(LocationStatus);
