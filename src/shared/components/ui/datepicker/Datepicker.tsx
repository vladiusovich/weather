import React, { useState } from "react";
import { YStack } from "tamagui";
import DateTimePicker, { DateType, useDefaultStyles } from "react-native-ui-datepicker";
import useModalController from "@hooks/useModalController";
import Input, { InputProps } from "../input/Input";
import { CalendarDays } from "@tamagui/lucide-icons";
import SheetView from "../sheet/SheetView";
import { NativeSyntheticEvent, NativeTouchEvent, Pressable } from "react-native";
import Button from "../button/Button";
import { getDatetimeFormatter } from "@utils/datetime.helper";

// TODO: props
// single, range, multiple
export interface DatepickerPropsType extends InputProps {
    value?: string;
    onValueChange?: (value: string) => void;
    disabled?: boolean;
    snapPoints?: (number | string)[];
}

const Datepicker: React.FC<DatepickerPropsType> = ({
    value,
    onValueChange,
    snapPoints = [50],
    ...props
}) => {
    const { open, onOpen, onClose } = useModalController();
    const defaultStyles = useDefaultStyles();
    const [selected, setSelected] = useState<DateType | null>(value);

    const format = getDatetimeFormatter("date");

    const onPressOpen = (e: NativeSyntheticEvent<NativeTouchEvent>) => {
        onOpen();
    };

    const onPressApply = () => {
        const valueStr = selected?.toString() ?? "";
        onValueChange?.(valueStr);
        onClose();
    };

    const inputReadOnlyValue = format(value ?? "") ?? "";

    return (
        <>
            <Pressable onPress={onPressOpen}>
                <Input
                    value={inputReadOnlyValue}
                    iconRight={CalendarDays}
                    editable={false}
                    pointerEvents="none"
                    {...props}
                />
            </Pressable>

            <SheetView
                open={open}
                onClose={onClose}
                snapPoints={snapPoints}
            >
                <YStack gap={"$3"} flex={1}>
                    <DateTimePicker
                        mode="single"
                        hideWeekdays
                        date={selected}
                        onChange={({ date }) => setSelected(date)}
                        styles={defaultStyles}
                    />
                </YStack>

                <Button size={"$5"} onPress={onPressApply}>
                    Apply
                </Button>
            </SheetView>
        </>
    );
};

export default Datepicker;