import { GetProps, isWeb, styled } from "tamagui";
import { TextArea as BaseTextArea } from "tamagui/unstyled";

const StyledTextArea = styled(BaseTextArea, {
    fontFamily: "body",
    fontSize: "4",
    // line height breaks the native input
    lineHeight: isWeb ? "4" : undefined,
    fontWeight: "400",
    color: "color",
    bg: "background",
    px: "3-5",
    py: "3",
    rounded: "4",
    borderWidth: 1,
    borderColor: "controlBorder",
    outlineColor: "focus-visible:outline-color",
    outlineStyle: "focus-visible:solid",
    outlineWidth: "focus-visible:2px",
});

interface TextAreaProps extends Omit<GetProps<typeof StyledTextArea>, "onChangeText"> {
    onValueChange?: () => void;
}

const TextArea: React.FC<TextAreaProps> = ({
    onValueChange,
    ...props
}) => {
    return (
        <StyledTextArea
            onChangeText={onValueChange}
            // as tall as the text, unless the number of rows is set
            {...(props.rows === undefined && { height: "auto" })}
            {...props}
        />
    );
};

export default TextArea;
