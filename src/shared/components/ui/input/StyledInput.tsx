import { isWeb, styled } from "tamagui";
import { Input } from "tamagui/unstyled";

export const StyledInput = styled(Input, {
    fontFamily: "body",
    fontSize: "2",
    // line height breaks the native input
    lineHeight: isWeb ? "2" : undefined,
    fontWeight: "400",
    color: "color",
    flex: 1,
    bg: "transparent",
    px: "3",
    py: "3",
    height: "auto",
    rounded: "4",
    borderWidth: 1,
    // the visible border and the focus outline belong to InputContainer
    borderColor: "transparent",
    outlineWidth: 0,
});
