import React from "react";
import { observer } from "mobx-react-lite";
import UI from "@shared/components/ui";
import UiSection, { UiVariant } from "../UiSection";
import { Heart, Plus, Settings, Trash2 } from "@shared/components/icons";
import type { ControlSize } from "@theme/sizing";

const sizes: ControlSize[] = ["xs", "sm", "md", "lg", "xl"];

const Buttons: React.FC = () => {
    return (
        <UiSection header="Buttons" description="UI.Button">
            <UiVariant label="Variants" row>
                <UI.Button>Default</UI.Button>
                <UI.Button variant="outlined">Outlined</UI.Button>
                <UI.Button chromeless>Chromeless</UI.Button>
                <UI.Button bg="accent-background press:accentPress" color="accent-color">Accent</UI.Button>
            </UiVariant>

            <UiVariant label="Sizes" row>
                {sizes.map((s) => (
                    <UI.Button key={s} size={s}>{s}</UI.Button>
                ))}
            </UiVariant>

            <UiVariant label="With icon" row>
                <UI.Button icon={Plus}>Add</UI.Button>
                <UI.Button iconAfter={Settings}>Settings</UI.Button>
            </UiVariant>

            <UiVariant label="Icon only" row>
                <UI.Button circular icon={Heart} />
                <UI.Button square icon={Plus} />
                <UI.Button circular size="xl" icon={Trash2} />
            </UiVariant>

            <UiVariant label="States" row>
                <UI.Button loading>Loading</UI.Button>
                <UI.Button loading loadingIconAligment="left">Loading left</UI.Button>
                <UI.Button disabled opacity={0.5}>Disabled</UI.Button>
            </UiVariant>

            <UiVariant label="Full width">
                <UI.Button size="xl">Primary action</UI.Button>
            </UiVariant>
        </UiSection>
    );
};

export default observer(Buttons);
