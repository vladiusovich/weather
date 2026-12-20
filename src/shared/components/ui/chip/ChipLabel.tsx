import { styled, Text } from "tamagui";

const ChipLabel = styled(Text, {
    color: "color",
    variants: {
        size: {
            sm: {
                fontSize: "1"
            },
            md: {
                fontSize: "2"
            },
            lg: {
                fontSize: "3"
            },
        },
    },
    defaultVariants: { size: "sm" }
} as const);


export default ChipLabel;
