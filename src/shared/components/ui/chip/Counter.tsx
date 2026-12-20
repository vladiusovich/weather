import { styled, Text, View } from "tamagui";
import { ChipProps } from "./Chip";

const CounterView = styled(View, {
    bg: "surfaceCard",
    justify: "center",
    items: "center",
    rounded: 24,
    variants: {
        size: {
            // minWidth + px: two-digit values ("10") must not overflow the badge
            sm: { minW: 16, h: 16, px: 3 },
            md: { minW: 18, h: 18, px: 4 },
            lg: { minW: 22, h: 22, px: 5 },
        },
    },
    defaultVariants: { size: "sm" }
} as const);

const CounterLabel = styled(Text, {
    color: "color",
    fontWeight: 800,
    variants: {
        size: {
            sm: { fontSize: 10 },
            md: {
                fontSize: "2xs"
            },
            lg: {
                fontSize: "xs"
            },
        },
    },
    defaultVariants: { size: "sm" }
} as const);


interface CounterProps extends Pick<ChipProps, "size"> {
    children?: string | number | React.ReactNode;
    bg?: ChipProps["counterBg"];
    color?: ChipProps["counterColor"];
}

const Counter: React.FC<CounterProps> = ({
    size = "md",
    children,
    bg,
    color,
}) => {
    // 0 is a valid score, only skip when nothing was passed
    if (children === undefined || children === null || children === "") {
        return null;
    }

    return (
        <CounterView size={size} {...(bg ? { bg: bg as any } : {})}>
            <CounterLabel size={size} {...(color ? { color: color as any } : {})}>
                {children}
            </CounterLabel>
        </CounterView>
    );
};

export default Counter;