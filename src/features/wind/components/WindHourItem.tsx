import React from "react";
import UI from "@shared/components/ui";
import WindArrow from "@shared/components/windArrow/WindArrow";
import useWindFormat from "../hooks/useWindFormat";
import { WindHour } from "../utils/wind.utils";

type Props = {
    hour: WindHour;
    /** "15:00", "Now" or the day of the week at midnight */
    label: string;
    /** Wind speed at the top of the bars, m/s; the same for the whole strip */
    maxSpeed: number;
    selected: boolean;
    onSelect: (time: number) => void;
};

/** One hour of the strip: arrow, direction, bars of the speed and the gust, both figures */
const WindHourItem: React.FC<Props> = ({ hour, label, maxSpeed, selected, onSelect }) => {
    const format = useWindFormat();
    const { time, speed, gust, direction } = hour;
    const height = (value: number) => `${Math.round((100 * value) / maxSpeed)}%` as const;

    return (
        <UI.YStack
            w="12"
            py="2"
            gap="1"
            items="center"
            rounded="10"
            bg={selected ? "surfaceHighlight" : "transparent"}
            onPress={() => onSelect(time)}
            accessible
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={[label, format.from(direction), format.speed(speed)].join(", ")}
        >
            <UI.Typo.Text fontSize="2" numberOfLines={1}>{label}</UI.Typo.Text>
            <UI.View h="6" justify="center">
                {direction !== null && <WindArrow from={direction} size={20} />}
            </UI.View>
            <UI.Typo.Text fontSize="2" color="textMuted">
                {direction === null ? "—" : format.point(direction)}
            </UI.Typo.Text>

            <UI.View w="3" h="14">
                {gust !== null && (
                    <UI.View
                        position="absolute"
                        b={0}
                        w="100%"
                        h={height(gust)}
                        rounded="10"
                        bg="accentIcon"
                        opacity={0.3}
                    />
                )}
                <UI.View position="absolute" b={0} w="100%" h={height(speed)} rounded="10" bg="accentIcon" />
            </UI.View>

            <UI.Typo.Text fontSize="3" fontWeight="600" numberOfLines={1}>{format.speed(speed)}</UI.Typo.Text>
            <UI.Typo.Text fontSize="2" color="textMuted" numberOfLines={1}>
                {gust === null ? "—" : format.speed(gust)}
            </UI.Typo.Text>
        </UI.YStack>
    );
};

export default React.memo(WindHourItem);
