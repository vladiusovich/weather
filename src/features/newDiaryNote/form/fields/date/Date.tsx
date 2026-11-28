import { observer } from "mobx-react-lite";
import React from "react";
import UI from "src/shared/components/ui";
import Form from "@shared/form/index";
import type { DatepickerPropsType } from "src/shared/components/ui/datepicker/Datepicker";

type DateTimeInputProps = Omit<DatepickerPropsType, "value" | "onValueChange"> & {
    value?: Date;
    onValueChange?: (value: Date) => void;
};

/** Keeps the form value a real `Date`, while the shared picker works with strings */
const DateTimeInput: React.FC<DateTimeInputProps> = ({ value, onValueChange, ...props }) => {
    return (
        <UI.DatePicker
            {...props}
            value={value ? new Date(value).toISOString() : undefined}
            onValueChange={(v) => v && onValueChange?.(new Date(v))}
            // a diary note describes something that already happened
            maxDate={new Date()}
            withTime
        />
    );
};

const DateField: React.FC = () => {
    return (
        <Form.Field
            component={DateTimeInput}
            name='date'
            size={"$5"}
            scaleIcon={1.4}
            snapPoints={[60]}
        />
    );
};

export default observer(DateField);
