import React, { useId, useState } from "react";
import {
    Label,
    Switch as TamaguiSwitch,
    SwitchProps as TamaguiSwitchProps,
    XStack,
} from "tamagui";

export interface SwitchProps extends TamaguiSwitchProps {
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
    // Only size tokens ("$3") count: ListItem's iconAfter clones the element and injects
    // its numeric icon size, which would shrink the switch to a thin bar
    const size = typeof sizeProp === "string" ? sizeProp : "$3";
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
        <TamaguiSwitch
            id={switchId}
            size={size}
            checked={isOn}
            onCheckedChange={onChange}
            // same accent as the selected tab in the tab bar, faded in/out
            animation="quick"
            animateOnly={["backgroundColor"]}
            {...(isOn ? { bg: "$accent7" } : {})}
            {...props}
        >
            <TamaguiSwitch.Thumb animation="quick" />
        </TamaguiSwitch>
    );

    if (!label) return control;

    return (
        <XStack items="center" gap="$3">
            {control}
            <Label size={size} htmlFor={switchId} disabled={props.disabled}>
                {label}
            </Label>
        </XStack>
    );
};

export default Switch;
