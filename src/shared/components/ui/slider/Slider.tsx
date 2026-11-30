import React from "react";
import { GestureDetector, GestureType, LegacyComposedGesture } from "react-native-gesture-handler";
import { ColorTokens, Slider as SliderComponent, SliderProps } from "tamagui";

export interface ExSliderProps extends SliderProps {
    gesture?: LegacyComposedGesture | GestureType;
    /** Color of the filled part of the track */
    activeColor?: ColorTokens | string;
};

const Slider: React.FC<ExSliderProps> = ({ activeColor, ...props }) => {
    const slider = (
        <SliderComponent {...props}>
            <SliderComponent.Track>
                <SliderComponent.TrackActive {...(activeColor ? { bg: activeColor as any } : {})} />
            </SliderComponent.Track>
            <SliderComponent.Thumb circular index={0} />
        </SliderComponent>
    );

    if (props?.gesture) {
        return (
            <GestureDetector gesture={props?.gesture}>
                {slider}
            </GestureDetector>
        );
    }

    return slider;
};

export default Slider;
