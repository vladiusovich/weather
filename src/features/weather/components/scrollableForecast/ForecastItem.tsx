import React from "react";
import { Umbrella } from "@tamagui/lucide-icons-2";
import UI from "src/shared/components/ui";
import Format from "src/shared/components/format";

/**
 * All props are primitives, so React.memo can skip re-rendering
 * items whose data didn't change.
 */
interface ForecastItemProps {
    /** ISO time of the item */
    time: string;
    /** How to format the top caption: hour or day of week */
    labelVariant: "time" | "dayOfWeek";
    /** WMO weather code for the icon */
    weatherCode?: number | null;
    /** Main temperature */
    temperature?: number | null;
    /** What the secondary value is: humidity (%) or min temperature */
    secondaryType: "humidity" | "temperature";
    secondaryValue?: number | null;
    /** Precipitation probability, % */
    precipitation?: number | null;
    current?: boolean;
}

export const FORECAST_ITEM_WIDTH = 64;

/**
 * Every row has a fixed height, so hourly and daily forecasts
 * render items of exactly the same size regardless of content.
 */
const Slot: React.FC<{ height: number; children?: React.ReactNode }> = ({ height, children }) => (
    <UI.View height={height} items="center" justify="center">
        {children}
    </UI.View>
);

const ForecastItem: React.FC<ForecastItemProps> = ({
    time,
    labelVariant,
    weatherCode,
    temperature,
    secondaryType,
    secondaryValue,
    precipitation,
    current,
}) => {
    return (
        <UI.YStack
            width={FORECAST_ITEM_WIDTH}
            py="$3"
            gap="$1.5"
            items="center"
            rounded={FORECAST_ITEM_WIDTH / 2}
            bg={current ? "$background08" : "$background02"}
        >
            <Slot height={18}>
                <Format.Date fontSize="$2" variant={labelVariant} value={time} />
            </Slot>
            <Slot height={32}>
                <Format.WmoIcon size={26} strokeWidth={1.5} value={weatherCode} />
            </Slot>
            <Slot height={24}>
                <Format.Temp fontSize="$5" fontWeight="600" value={temperature} />
            </Slot>
            <Slot height={18}>
                {secondaryType === "humidity" ? (
                    <Format.Humidity fontSize="$1" opacity={0.7} value={secondaryValue ?? undefined} />
                ) : (
                    <Format.Temp fontSize="$2" opacity={0.7} value={secondaryValue} />
                )}
            </Slot>
            <Slot height={18}>
                {precipitation != null && (
                    <UI.XStack gap="$0.5" items="center" opacity={precipitation > 0 ? 1 : 0.5}>
                        <Umbrella size={12} />
                        <UI.Typo.Text fontSize="$1">{precipitation}%</UI.Typo.Text>
                    </UI.XStack>
                )}
            </Slot>
        </UI.YStack>
    );
};

export default React.memo(ForecastItem);
