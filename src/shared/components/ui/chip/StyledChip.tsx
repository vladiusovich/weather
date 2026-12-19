import { styled, XStack } from "tamagui";

const StyledChip = styled(XStack, {
    items: "center",
    justify: "center",
    gap: "2",
    rounded: 24,
    variants: {
        variant: {
            solid: { bg: "background04" },
            outline: { bg: "transparent", borderWidth: 1, borderColor: "color6" },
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
        ? { backgroundColor: "green2", borderColor: "green6" }
        : { backgroundColor: "background08" };
});

export default StyledChip;
