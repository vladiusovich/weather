import { styled, View } from "tamagui";

const radius = 15;

const Papper = styled(View, {
    p: "4",
    bg: "surfaceCard",
    rounded: radius,
    variants: {
        /** Set it on a card with `onPress`. A press style on every card would make all of them catch touches */
        pressable: {
            true: { bg: "surfaceCard press:surfacePress" },
        },
    } as const,
});

export default Papper;
