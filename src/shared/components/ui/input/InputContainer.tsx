import { styled, XStack } from "tamagui";

const radius = 12;

const InputContainer = styled(XStack, {
    overflow: "hidden",
    borderWidth: "0-5",
    borderBottomStartRadius: radius,
    borderBottomEndRadius: radius,
    borderTopStartRadius: radius,
    borderTopEndRadius: radius,
    variants: {
        variant: {
            outlined: {
                borderColor: "color5 hover:color7",
            },
        },
        isFocused: {
            true: {
                // This should have been the outlineColor, need to understand the theme better
                outlineColor: "color7",
                outlineWidth: 2,
                outlineStyle: "solid",
            },
        },
        isError: {
            true: {
                borderColor: "red6 hover:red6",
                outlineColor: "red6",
            },
        },
    } as const,
});

export default InputContainer;
