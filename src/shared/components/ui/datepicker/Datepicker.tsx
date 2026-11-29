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
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
// month / weekday names for the calendar
import "dayjs/locale/ru";

// TODO: props
// single, range, multiple
export interface DatepickerPropsType extends InputProps {
    value?: string;
    onValueChange?: (value: string) => void;
    disabled?: boolean;
    snapPoints?: (number | string)[];
    /** Also pick hours and minutes; the input then shows date + time */
    withTime?: boolean;
    /** Latest selectable moment, e.g. `new Date()` to forbid the future */
    maxDate?: Date | string;
}

const Datepicker: React.FC<DatepickerPropsType> = ({
    value,
    onValueChange,
    snapPoints = [50],
    withTime = false,
    maxDate,
    ...props
}) => {
    const { t, i18n } = useTranslation();
    const { open, onOpen, onClose } = useModalController();
    const defaultStyles = useDefaultStyles();
    const [selected, setSelected] = useState<DateType | null>(value);

    const format = getDatetimeFormatter(withTime ? "datetime" : "date");

    const onPressOpen = (e: NativeSyntheticEvent<NativeTouchEvent>) => {
        // start from the current value, not from what was picked and dismissed last time
        setSelected(value ?? null);
        onOpen();
    };

    const onPressApply = () => {
        let picked = selected ? dayjs(selected) : null;
        // the calendar may hand back "today" with a later time than now
        if (picked && maxDate && picked.isAfter(dayjs(maxDate))) {
            picked = dayjs(maxDate);
        }
        onValueChange?.(picked?.isValid() ? picked.toISOString() : "");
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
                        // never null: the lib copies `date` into the shown month, and dayjs(null) is
                        // invalid → RangeError in getMonthDays. undefined falls back to today
                        date={selected ?? undefined}
                        onChange={({ date }) => setSelected(date)}
                        styles={defaultStyles}
                        timePicker={withTime}
                        maxDate={maxDate}
                        locale={i18n.language}
                    />
                </YStack>

                <Button size={"$5"} onPress={onPressApply}>
                    {t("common.actions.apply")}
                </Button>
            </SheetView>
        </>
    );
};

export default Datepicker;