import React, { useState } from "react";
import { observer } from "mobx-react-lite";
import UI from "@shared/components/ui";
import UiSection, { UiVariant } from "../UiSection";
import type { ControlSize } from "@theme/sizing";

const sizes: ControlSize[] = ["sm", "md", "lg"];

const Switches: React.FC = () => {
    const [wifi, setWifi] = useState(true);
    const [darkMode, setDarkMode] = useState(false);

    return (
        <UiSection header="Switch" description="UI.Switch">
            <UiVariant label="With label (tap the text too)">
                <UI.Switch label="Wi-Fi" checked={wifi} onCheckedChange={setWifi} />
                <UI.Switch label="Dark mode" checked={darkMode} onCheckedChange={setDarkMode} />
            </UiVariant>

            <UiVariant label="Sizes" row>
                {sizes.map((s) => (
                    <UI.Switch key={s} size={s} defaultChecked />
                ))}
            </UiVariant>

            <UiVariant label="Disabled">
                <UI.Switch label="Disabled" disabled opacity={0.5} />
                <UI.Switch label="Disabled, on" disabled defaultChecked opacity={0.5} />
            </UiVariant>
        </UiSection>
    );
};

export default observer(Switches);
