import React from "react";
import StyledChip from "./StyledChip";
import ChipLabel from "./ChipLabel";
import Counter from "./Counter";
import { ColorTokens } from "tamagui";

export type SizeVariantType = "sm" | "md" | "lg";
export type ChipVariantType = "solid" | "outline";

export interface ChipProps {
    id: string;
    label: string | React.ReactNode;
    counter?: string | number | React.ReactNode;
    /** Background of the counter badge, e.g. to color-code a score */
    counterBg?: ColorTokens | string;
    /** Text color of the counter badge */
    counterColor?: ColorTokens | string;
    accessibilityLabel?: string;
    icon?: React.ReactNode;
    size?: SizeVariantType;
    variant?: ChipVariantType;
    pressable?: boolean;
    selected?: boolean;
    onPress?: (id: string) => void;
}

const Chip = ({
    id,
    label,
    counter,
    counterBg,
    counterColor,
    accessibilityLabel,
    icon,
    size = "md",
    variant = "outline",
    selected = false,
    onPress,
}: ChipProps) => {
    return (
        <StyledChip
            variant={variant}
            size={size}
            // without a handler the chip stays a plain view: no press responder per chip in long lists
            onPress={onPress ? () => onPress(id) : undefined}
            selected={selected}
            accessibilityLabel={accessibilityLabel}
        >
            {icon}
            <ChipLabel size={size}>
                {label}
            </ChipLabel>
            <Counter size={size} bg={counterBg} color={counterColor}>
                {counter}
            </Counter>
        </StyledChip>
    );
};

export default Chip;
