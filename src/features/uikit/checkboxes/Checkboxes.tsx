import React, { useState } from "react";
import { observer } from "mobx-react-lite";
import UI from "@shared/components/ui";
import UiSection, { UiVariant } from "../UiSection";
import type { ControlSize } from "@theme/sizing";

const sizes: ControlSize[] = ["md", "lg", "xl"];

const Checkboxes: React.FC = () => {
    const [notify, setNotify] = useState(true);
    const [sync, setSync] = useState(false);

    return (
        <UiSection header="Checkbox" description="UI.Checkbox">
            <UiVariant label="With label (tap the text too)">
                <UI.Checkbox label="Notifications" checked={notify} onCheckedChange={setNotify} />
                <UI.Checkbox label="Sync in background" checked={sync} onCheckedChange={setSync} />
            </UiVariant>

            <UiVariant label="Sizes" row>
                {sizes.map((s) => (
                    <UI.Checkbox key={s} size={s} defaultChecked />
                ))}
            </UiVariant>

            <UiVariant label="Disabled">
                <UI.Checkbox label="Disabled" disabled opacity={0.5} />
                <UI.Checkbox label="Disabled, checked" disabled defaultChecked opacity={0.5} />
            </UiVariant>
        </UiSection>
    );
};

export default observer(Checkboxes);
