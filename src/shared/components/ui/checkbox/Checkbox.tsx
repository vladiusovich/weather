import React, { useId } from "react";
import { Check } from "@shared/components/icons";
import {
    Checkbox as TamaguiCheckbox,
    CheckboxProps as TamaguiCheckboxProps,
    Label,
    XStack,
} from "tamagui";

export interface CheckboxProps extends Omit<TamaguiCheckboxProps, "checked" | "onCheckedChange"> {
    checked?: boolean;
    onCheckedChange?: (checked: boolean) => void;
    /** Text next to the box; tapping it toggles the checkbox too */
    label?: string;
}

const Checkbox: React.FC<CheckboxProps> = ({
    label,
    checked,
    onCheckedChange,
    size = "$4",
    id,
    ...props
}) => {
    const generatedId = useId();
    const checkboxId = id ?? generatedId;

    const box = (
        <TamaguiCheckbox
            id={checkboxId}
            size={size}
            checked={checked}
            // tamagui also reports "indeterminate"; this component is boolean only
            onCheckedChange={(value) => onCheckedChange?.(value === true)}
            {...props}
        >
            <TamaguiCheckbox.Indicator>
                <Check />
            </TamaguiCheckbox.Indicator>
        </TamaguiCheckbox>
    );

    if (!label) return box;

    return (
        <XStack items="center" gap="$3">
            {box}
            <Label size={size} htmlFor={checkboxId} disabled={props.disabled}>
                {label}
            </Label>
        </XStack>
    );
};

export default Checkbox;
