import React from "react";
import { useTranslation } from "react-i18next";
import { Umbrella } from "@shared/components/icons";
import UI from "@shared/components/ui";
import Format from "@shared/components/format";
import WindArrow from "@shared/components/windArrow/WindArrow";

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
    /** Smaller temperature below the main one: "feels like" of an hour, min of a day */
    secondaryTemperature?: number | null;
    /** Precipitation probability, % */
    precipitation?: number | null;
    /** Wind speed, m/s; the row is left out without it (daily forecast) */
    windSpeed?: number | null;
    /** Where the wind blows from, degrees */
    windDirection?: number | null;
    current?: boolean;
}

export const FORECAST_ITEM_WIDTH = 64;

/**
 * Every row has a fixed height, so all items of a forecast are of the same size
 * regardless of content. Hours have one more row than days, the wind.
 */
const Slot: React.FC<{ height: number; children?: React.ReactNode }> = ({ height, children }) => (
    <UI.View h={height} items="center" justify="center">
        {children}
    </UI.View>
);

const ForecastItem: React.FC<ForecastItemProps> = ({
    time,
    labelVariant,
    weatherCode,
    temperature,
    secondaryTemperature,
    precipitation,
    windSpeed,
    windDirection,
    current,
}) => {
    const { t } = useTranslation();

    return (
        <UI.YStack
            w={FORECAST_ITEM_WIDTH}
            py="3"
            gap="1-5"
            items="center"
            rounded={FORECAST_ITEM_WIDTH / 2}
            bg={current ? "surfaceHighlight" : "surfaceNested"}
        >
            <Slot height={18}>
                <Format.Date fontSize="1" variant={labelVariant} value={time} />
            </Slot>
            <Slot height={32}>
                <Format.WmoIcon size={26} strokeWidth={1.5} value={weatherCode} />
            </Slot>
            <Slot height={24}>
                <Format.Temp fontSize="3" fontWeight="600" value={temperature} />
            </Slot>
            <Slot height={18}>
                <Format.Temp fontSize="1" opacity={0.7} value={secondaryTemperature} />
            </Slot>
            <Slot height={18}>
                {precipitation != null && (
                    <UI.XStack gap="0-5" items="center" opacity={precipitation > 0 ? 1 : 0.5}>
                        <Umbrella size={12} />
                        <UI.Typo.Text fontSize="1">{precipitation}%</UI.Typo.Text>
                    </UI.XStack>
                )}
            </Slot>
            {windSpeed != null && (
                <Slot height={18}>
                    <UI.XStack gap="0-5" items="center">
                        {windDirection != null && <WindArrow from={windDirection} size={12} />}
                        <UI.Typo.Text fontSize="1">
                            {t("meteo.wind.speed", { value: Math.round(windSpeed) })}
                        </UI.Typo.Text>
                    </UI.XStack>
                </Slot>
            )}
        </UI.YStack>
    );
};

export default React.memo(ForecastItem);
