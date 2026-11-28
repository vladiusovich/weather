import React from "react";
import { Umbrella } from "@tamagui/lucide-icons";
import UI from "src/shared/components/ui";

interface ForecastItemProps {
    /** Top caption: hour or day of week */
    label: React.ReactNode;
    /** Weather icon */
    icon: React.ReactNode;
    /** Main value (temperature) */
    value: React.ReactNode;
    /** Secondary value (humidity / min temperature) */
    secondary?: React.ReactNode;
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
    label,
    icon,
    value,
    secondary,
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
            <Slot height={18}>{label}</Slot>
            <Slot height={32}>{icon}</Slot>
            <Slot height={24}>{value}</Slot>
            <Slot height={18}>{secondary}</Slot>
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
