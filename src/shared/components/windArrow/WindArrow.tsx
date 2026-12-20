import React from "react";
import { useTheme } from "tamagui";
import Svg, { Path } from "react-native-svg";
import { toBlowingTo } from "@utils/wind.helper";

type Props = {
    /** Direction the wind blows from, degrees */
    from: number;
    size: number;
};

/** Small accent arrow that points where the wind blows; decorative, put the direction in text next to it */
const WindArrow: React.FC<Props> = ({ from, size }) => {
    const color = useTheme().accentIcon?.val as string;

    return (
        <Svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            style={{ transform: [{ rotate: `${toBlowingTo(from)}deg` }] }}
        >
            <Path
                d="M12 2l6.5 19L12 16.5 5.5 21z"
                fill={color}
                stroke={color}
                strokeWidth={2.5}
                strokeLinejoin="round"
            />
        </Svg>
    );
};

export default WindArrow;
