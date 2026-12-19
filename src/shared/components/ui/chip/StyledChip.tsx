import { styled, XStack } from "tamagui";

const StyledChip = styled(XStack, {
    items: "center",
    justify: "center",
    gap: "2",
    rounded: 24,
    variants: {
        variant: {
            solid: { bg: "surfaceCard" },
            outline: { bg: "transparent", borderWidth: 1, borderColor: "controlBorder" },
        },
        selected: styled.dynamic<boolean>(),
        size: {
            sm: { px: "3", py: "2" },
            md: { px: "3", py: 10 },
            lg: { px: "5", py: "3" },
        },
    } as const,
    defaultVariants: {
        variant: "solid",
        size: "sm",
    },
}).resolve(({ selected, variant }) => {
    if (!selected) return;

    return variant === "outline"
        ? { bg: "green-2", borderColor: "green-6" }
        : { bg: "surfaceHighlight" };
});

export default StyledChip;
