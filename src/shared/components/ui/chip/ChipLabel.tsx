import { styled, Text } from "tamagui";

const ChipLabel = styled(Text, {
    color: "color",
    variants: {
        size: {
            sm: {
                fontSize: "2xs"
            },
            md: {
                fontSize: "xs"
            },
            lg: {
                fontSize: "1"
            },
        },
    },
    defaultVariants: { size: "sm" }
} as const);


export default ChipLabel;
