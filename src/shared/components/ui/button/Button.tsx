import { FunctionComponent, JSX } from "react";
import { GetProps, isWeb, Spinner, styled } from "tamagui";
import {
    ButtonBehaviorProps,
    ButtonFrame as BaseButtonFrame,
    ButtonText as BaseButtonText,
    useButton,
} from "tamagui/unstyled";
import { ControlSize, DEFAULT_CONTROL_SIZE, getControlSizing } from "@theme/sizing";

type ButtonIconProps = { color?: any; size?: any }
type IconProp = JSX.Element | FunctionComponent<ButtonIconProps> | null

const ButtonFrame = styled(BaseButtonFrame, {
    bg: "control hover:controlPress press:controlPress",
    borderWidth: 1,
    borderColor: "transparent",
    cursor: "web:pointer",
    outlineColor: "focus-visible:outline-color",
    outlineStyle: "focus-visible:solid",
    outlineWidth: "focus-visible:2px",

    variants: {
        variant: {
            outlined: {
                bg: "transparent hover:transparent press:transparent",
                borderColor: "controlBorder",
            },
        },
        chromeless: {
            true: {
                bg: "transparent",
            },
        },
    } as const,
});

const ButtonText = styled(BaseButtonText, {
    fontFamily: "body",
    color: "color",
    fontWeight: "400",
    select: "none",
});

// the web spinner knows only named sizes, the native one takes the icon size
const ButtonSpinner = ({ size, color }: ButtonIconProps) => <Spinner size={isWeb ? "small" : size} color={color} />;

export interface ButtonProps extends Omit<GetProps<typeof ButtonFrame>, keyof ButtonBehaviorProps | "size">, ButtonBehaviorProps {
    size?: ControlSize
    /** Round button, for a single icon */
    circular?: boolean
    /** Same width and height, for a single icon */
    square?: boolean
    loading?: boolean
    loadingIcon?: IconProp
    loadingIconAligment?: "left" | "right"
}

const Button = ({
    size = DEFAULT_CONTROL_SIZE,
    circular = false,
    square = false,
    loading = false,
    loadingIcon = ButtonSpinner,
    loadingIconAligment = "right",
    disabled = false,
    ...rest
}: ButtonProps) => {
    const { fontSize, lineHeight, paddingInline, gap, radius, height, icon } = getControlSizing(size);

    // a button that shares a row with others is as wide as the row allows: keep the space for the label
    const sharesRow = rest.flex !== undefined;

    const { props } = useButton(
        {
            disabled: disabled || loading,
            ...(loading && {
                [loadingIconAligment === "left" ? "icon" : "iconAfter"]: loadingIcon,
                opacity: 0.5,
            }),
            ...rest,
        },
        {
            Text: ButtonText,
            iconSize: icon,
            // not `ellipsis`: in v3 it does nothing on native
            textProps: { fontSize, lineHeight, numberOfLines: 1 },
        },
    );

    return (
        <ButtonFrame
            h={height}
            gap={gap}
            rounded={circular ? 1000 : radius}
            {...(circular || square
                ? { w: height, minW: height, maxW: height, minH: height, maxH: height, p: 0 }
                : { px: sharesRow ? "2" : paddingInline })}
            {...props}
        />
    );
};

export default Button;
