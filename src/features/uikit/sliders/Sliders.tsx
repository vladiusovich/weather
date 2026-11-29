import React, { useState } from "react";
import { observer } from "mobx-react-lite";
import UI from "src/shared/components/ui";
import UiSection, { UiVariant } from "../UiSection";

const Sliders: React.FC = () => {
    const [value, setValue] = useState([4]);

    return (
        <UiSection header="Slider" description="UI.Slider">
            <UiVariant label={`Default · ${value[0]}`}>
                <UI.Slider
                    size="$2"
                    min={0}
                    max={10}
                    step={1}
                    value={value}
                    onValueChange={setValue}
                />
            </UiVariant>

            <UiVariant label="Active color">
                <UI.Slider
                    size="$2"
                    min={0}
                    max={10}
                    step={1}
                    defaultValue={[7]}
                    activeColor="$green9"
                />
            </UiVariant>

            <UiVariant label="Disabled">
                <UI.Slider
                    size="$2"
                    min={0}
                    max={10}
                    defaultValue={[3]}
                    disabled
                    opacity={0.5}
                />
            </UiVariant>
        </UiSection>
    );
};

export default observer(Sliders);
