import { SizeTokens, TokensParsed } from "@tamagui/web";
import { FunctionComponent, JSX } from "react";
import { Button as UiButton, ButtonProps as UiButtonProps, getTokens, Spinner } from "tamagui";

type InputComponentIconProps = { color?: any; size?: any }
type IconProp = JSX.Element | FunctionComponent<InputComponentIconProps> | null

export interface ButtonProps extends UiButtonProps {
    loading?: boolean
    loadingIcon?: IconProp
    loadingIconAligment?: "left" | "right"
    square?: boolean
}

export const getSquareShapeSize = (size: number | SizeTokens | undefined, { tokens }: { tokens: TokensParsed }) => {
    const map = tokens.size as unknown as Record<string, number>;
    const width = map[size as string] ?? size;
    const height = map[size as string] ?? size;

    return {
        width,
        height,
        minWidth: width,
        maxWidth: width,
        maxHeight: height,
        minHeight: height,
        padding: 0,
    };
};

const getShapeSize = ({
    size,
    tokens,
    shape,
}: {
    size: number | SizeTokens | undefined
    tokens: TokensParsed
    shape?: "square"
}) => {
    if (!shape) {
        return {};
    }

    return getSquareShapeSize(size, {
        tokens,
    });
};

const Button = (props: ButtonProps) => {
    const {
        loading = false,
        loadingIconAligment,
        children,
        square = false,
        ...rest
    } = props;

    const size = props.size || (props.unstyled ? undefined : "$true");

    const tokens = getTokens({ prefixed: true });
    const shapeSize = getShapeSize({
        size,
        tokens,
        shape: square ? "square" : undefined,
    });

    const loadingIcon = props?.loadingIcon ?? Spinner;

    return (
        <UiButton
            size={size}
            disabled={loading}
            {...(loading
                ? loadingIconAligment === "left"
                    // `icon` is the left slot; `left` is a position style prop and crashes natively
                    ? { icon: loadingIcon, opacity: 0.5 }
                    : { iconAfter: loadingIcon, opacity: 0.5 }
                : {})}
            {...(square && shapeSize)}
            {...rest}
        >
            {children}
        </UiButton>
    );
};

export default Button;