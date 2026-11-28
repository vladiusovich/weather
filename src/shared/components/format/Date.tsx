import React from "react";
import UI from "src/shared/components/ui";
import { DateVariantType, getDatetimeFormatter } from "@utils/datetime.helper";
import { TextStyle } from "tamagui";
import { useTranslation } from "react-i18next";

type DateProps = {
    value: string | undefined;
    asDayOfWeek?: boolean;
    variant: DateVariantType;
} & TextStyle;

const Date: React.FC<DateProps> = ({
    value,
    asDayOfWeek,
    variant = "date",
    ...props
}) => {
    const { t } = useTranslation();

    if (!value) {
        return null;
    }

    const format = getDatetimeFormatter(variant);
    const formatedValue = format(value);

    if (formatedValue === null) {
        return null;
    }

    const text = variant === "dayOfWeek"
        ? t(`meteo.daysOfWeekShort.${formatedValue}`, { defaultValue: formatedValue })
        : formatedValue;

    return (
        <UI.XStack>
            <UI.Typo.Text {...props}>{text}</UI.Typo.Text>
        </UI.XStack>
    );
};

export default Date;
