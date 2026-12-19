import { styled, XStack } from "tamagui";

const radius = 12;

const InputContainer = styled(XStack, {
    overflow: "hidden",
    borderWidth: 1,
    borderBottomStartRadius: radius,
    borderBottomEndRadius: radius,
    borderTopStartRadius: radius,
    borderTopEndRadius: radius,
    variants: {
        variant: {
            outlined: {
                borderColor: "controlBorder hover:outline-color",
            },
        },
        isFocused: {
            true: {
                // This should have been the outlineColor, need to understand the theme better
                outlineColor: "outline-color",
                outlineWidth: 2,
                outlineStyle: "solid",
            },
        },
        isError: {
            true: {
                borderColor: "red-6 hover:red-6",
                outlineColor: "red-6",
            },
        },
    } as const,
});

export default InputContainer;
