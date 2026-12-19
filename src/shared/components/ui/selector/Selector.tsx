import React from "react";
import { Check, ChevronDown, ChevronUp } from "@shared/components/icons";
import { GetProps, ScrollView, styled } from "tamagui";
import { Adapt, Select, SelectProps, Sheet } from "tamagui/unstyled";

export interface SelectorOption {
    name: string;
    value: string;
};

export interface SelectorProps extends SelectProps {
    options?: SelectorOption[];
    label?: string;
    placeholder?: string;
    disabled?: boolean;
};

const Trigger = styled(Select.Trigger, {
    w: "100%",
    justify: "space-between",
    minH: "11",
    px: "4",
    py: "2-5",
    bg: "surfaceField hover:surfaceHighlight press:surfaceHighlight",
    borderWidth: 1,
    borderColor: "controlBorder",
    outlineColor: "focus-visible:outline-color",
    outlineStyle: "focus-visible:solid",
    outlineWidth: "focus-visible:2px",
});

const Item = styled(Select.Item, {
    w: "100%",
    justify: "space-between",
    minH: "11",
    p: "4",
    bg: "surfaceField hover:surfaceHighlight press:surfaceHighlight",
});

const textStyle = {
    fontFamily: "body",
    fontWeight: "400",
    color: "color",
} as const;

const scrollButtonProps = {
    items: "center",
    justify: "center",
    position: "relative",
    w: "100%",
    h: "9",
} as const satisfies GetProps<typeof Select.ScrollUpButton>;

/**
 * SelectDemoItem is a reusable component wrapping a customized Select.
 * It supports both custom and native modes based on the `native` prop.
 */
const Selector: React.FC<SelectorProps> = ({
    options = [],
    placeholder,
    label,
    disabled = false,
    open = false,
    onOpenChange,
    ...props
}) => {
    return (
        <Select {...props}>
            {/* The trigger button for the select */}
            <Trigger disabled={disabled} opacity={disabled ? 0.5 : 1}>
                <Select.Value {...textStyle} fontSize="4" lineHeight="4" numberOfLines={1} placeholder={placeholder} />
                <ChevronDown size={14} />
            </Trigger>

            {/* Use Adapt to render a Sheet for touch platforms */}
            {/* TODO: snapPointsMode  */}
            <Adapt platform="touch">
                <Sheet modal transition='quickest' snapPointsMode="percent" snapPoints={[50]}>
                    <Sheet.Overlay
                        transition='quickest'
                        bg="shadow-color"
                        opacity="1 enter:0 exit:0"
                    />
                    {/* <Sheet.Handle />

                    {/* The problem in Sheet.ScrollView. It does not work on real device (Pixel 8a\4a) */}
                    {/* I don't know why */}
                    <Sheet.Container>
                        <Sheet.Background bg="background" borderTopLeftRadius="4" borderTopRightRadius="4" />
                        {/* ScrollView insted of Sheet.ScrollView. It works fine */}
                        <ScrollView>
                            <Adapt.Contents />
                        </ScrollView>
                    </Sheet.Container>
                </Sheet>
            </Adapt>

            <Select.Content>
                <Select.ScrollUpButton {...scrollButtonProps}>
                    <ChevronUp size={20} />
                </Select.ScrollUpButton>

                {/* Viewport listing the select options */}
                <Select.Viewport bg="background">
                    <Select.Group>
                        {label && (
                            <Select.Label {...textStyle} fontSize="4" lineHeight="4" bg="background" p="4">
                                {label}
                            </Select.Label>
                        )}
                        {options.map(item => (
                            <Item key={item.name} value={item.value}>
                                <Select.ItemText {...textStyle} fontSize="5" lineHeight="4">{item.name}</Select.ItemText>
                                <Select.ItemIndicator>
                                    <Check size={20} />
                                </Select.ItemIndicator>
                            </Item>
                        ))}
                    </Select.Group>
                </Select.Viewport>

                <Select.ScrollDownButton {...scrollButtonProps}>
                    <ChevronDown size={20} />
                </Select.ScrollDownButton>
            </Select.Content>
        </Select>
    );
};

export default Selector;
