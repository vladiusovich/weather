import React, { useState } from "react";
import { observer } from "mobx-react-lite";
import UI from "src/shared/components/ui";
import UiSection, { UiVariant } from "../UiSection";

const Datepicker: React.FC = () => {
    const [date, setDate] = useState<string>();
    const [dateTime, setDateTime] = useState<string>();

    return (
        <UiSection header="Datepicker" description="UI.DatePicker">
            <UiVariant label="Date">
                <UI.DatePicker value={date} onValueChange={setDate} />
            </UiVariant>

            <UiVariant label="Date & time, no future">
                <UI.DatePicker
                    value={dateTime}
                    onValueChange={setDateTime}
                    withTime
                    maxDate={new Date()}
                />
            </UiVariant>
        </UiSection>
    );
};

export default observer(Datepicker);
