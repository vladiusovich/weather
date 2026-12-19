import React, { useId } from "react";
import { Check } from "@shared/components/icons";
import { Label, styled, XStack } from "tamagui";
import { Checkbox as BaseCheckbox, CheckboxProps as BaseCheckboxProps } from "tamagui/unstyled";
import { ControlSize, DEFAULT_CONTROL_SIZE, getControlSizing } from "@theme/sizing";

const CheckboxFrame = styled(BaseCheckbox, {
    items: "center",
    justify: "center",
    bg: "background press:surfaceHighlight",
    borderWidth: 1,
    borderColor: "controlBorder",
    outlineColor: "focus-visible:outline-color",
    outlineStyle: "focus-visible:solid",
    outlineWidth: "focus-visible:2px",
});

export interface CheckboxProps extends Omit<BaseCheckboxProps, "checked" | "onCheckedChange" | "size"> {
    size?: ControlSize;
    checked?: boolean;
    onCheckedChange?: (checked: boolean) => void;
    /** Text next to the box; tapping it toggles the checkbox too */
    label?: string;
}

const Checkbox: React.FC<CheckboxProps> = ({
    label,
    checked,
    onCheckedChange,
    size = DEFAULT_CONTROL_SIZE,
    id,
    ...props
}) => {
    const generatedId = useId();
    const checkboxId = id ?? generatedId;

    const { fontSize, height, square } = getControlSizing(size);

    const box = (
        <CheckboxFrame
            id={checkboxId}
            w={square}
            h={square}
            rounded={height / 8}
            checked={checked}
            // tamagui also reports "indeterminate"; this component is boolean only
            onCheckedChange={(value) => onCheckedChange?.(value === true)}
            {...props}
        >
            <BaseCheckbox.Indicator>
                <Check size={14} />
            </BaseCheckbox.Indicator>
        </CheckboxFrame>
    );

    if (!label) return box;

    return (
        <XStack items="center" gap="3">
            {box}
            <Label size={fontSize} lineHeight={`${height}px`} htmlFor={checkboxId} disabled={props.disabled}>
                {label}
            </Label>
        </XStack>
    );
};

export default Checkbox;
