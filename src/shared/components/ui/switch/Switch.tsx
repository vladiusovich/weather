import React, { useId, useState } from "react";
import { GetProps, Label, SizeTokens, styled, XStack } from "tamagui";
import {
    createSwitch,
    SwitchFrame as BaseSwitchFrame,
    SwitchThumbFrame as BaseSwitchThumbFrame,
} from "tamagui/unstyled";
import { ControlSize, getControlHeight, getControlSizing } from "@theme/sizing";

const DEFAULT_SIZE: ControlSize = "md";

const getTrackHeight = (size: ControlSize) => Math.round(getControlHeight(size) * 0.65);

const trackSizes = styled.dynamic<SizeTokens>((size) => {
    const height = getTrackHeight(size as ControlSize);
    return { width: height * 2, height, minHeight: height };
});

const thumbSizes = styled.dynamic<SizeTokens>((size) => {
    const side = getTrackHeight(size as ControlSize);
    return { width: side, height: side };
});

const SwitchFrame = styled(BaseSwitchFrame, {
    rounded: 1000,
    bg: "controlBorder",
    outlineColor: "focus-visible:outline-color",
    outlineStyle: "focus-visible:solid",
    outlineWidth: "focus-visible:2px",
    variants: {
        size: trackSizes,
    } as const,
});

/** White thumb reads on any track color in both themes, like native iOS/Android switches */
const SwitchThumb = styled(BaseSwitchThumbFrame, {
    rounded: 1000,
    bg: "white",
    boxShadow: "0 1px 2px rgba(0,0,0,0.2)",
    variants: {
        size: thumbSizes,
    } as const,
});

const BaseSwitch = createSwitch({ Frame: SwitchFrame, Thumb: SwitchThumb });

export interface SwitchProps extends Omit<GetProps<typeof BaseSwitch>, "size"> {
    /** A number is ignored: ListItem passes its icon size to everything in `iconAfter` */
    size?: ControlSize | number;
    /** Text next to the switch; tapping it toggles the switch too */
    label?: string;
}

const Switch: React.FC<SwitchProps> = ({
    label,
    size: sizeProp,
    id,
    checked,
    defaultChecked = false,
    onCheckedChange,
    ...props
}) => {
    // Only size names ("md") count: ListItem's iconAfter clones the element and injects
    // its numeric icon size, which would shrink the switch to a thin bar
    const size = typeof sizeProp === "string" ? sizeProp : DEFAULT_SIZE;
    const generatedId = useId();
    const switchId = id ?? generatedId;

    // Own state for the uncontrolled case, so the "on" color is known either way
    const [innerChecked, setInnerChecked] = useState(defaultChecked);
    const isOn = checked ?? innerChecked;

    const onChange = (value: boolean) => {
        if (checked === undefined) setInnerChecked(value);
        onCheckedChange?.(value);
    };

    const control = (
        <BaseSwitch
            id={switchId}
            size={size}
            checked={isOn}
            onCheckedChange={onChange}
            // same accent as the selected tab in the tab bar, faded in/out
            transition={{ preset: "quick", properties: "background-color" }}
            activeStyle={{ backgroundColor: "accentIcon" }}
            {...props}
        >
            <BaseSwitch.Thumb transition="quick" />
        </BaseSwitch>
    );

    if (!label) return control;

    return (
        <XStack items="center" gap="3">
            {control}
            <Label
                size={getControlSizing(size).fontSize}
                lineHeight={`${getControlHeight(size)}px`}
                htmlFor={switchId}
                disabled={props.disabled}
            >
                {label}
            </Label>
        </XStack>
    );
};

export default Switch;
