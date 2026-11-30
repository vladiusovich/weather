import React, { useState } from "react";
import { observer } from "mobx-react-lite";
import UI from "src/shared/components/ui";
import UiSection, { UiVariant } from "../UiSection";
import { ChipVariantType, SizeVariantType } from "src/shared/components/ui/chip/Chip";
import { Sun } from "@tamagui/lucide-icons-2";

const variants: ChipVariantType[] = ["solid", "outline"];
const sizes: SizeVariantType[] = ["sm", "md", "lg"];
const selectable = ["Headache", "Fatigue", "Nausea", "Dizziness"];

const Chips: React.FC = () => {
    const [selected, setSelected] = useState<string[]>(["Fatigue"]);

    const toggle = (id: string) => setSelected((prev) =>
        prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]);

    return (
        <UiSection header="Chips" description="UI.Chip">
            {variants.map((variant) => (
                <UiVariant key={variant} label={`${variant} · sizes`} row>
                    {sizes.map((size) => (
                        <UI.Chip
                            key={size}
                            id={`${variant}-${size}`}
                            label={size}
                            variant={variant}
                            size={size}
                        />
                    ))}
                </UiVariant>
            ))}

            <UiVariant label="Counter & icon" row>
                <UI.Chip id="c1" label="Counter" counter={3} />
                <UI.Chip id="c2" label="Colored" counter={8} counterBg="$green8" counterColor="white" />
                <UI.Chip id="c3" label="Icon" icon={<Sun size={14} />} />
            </UiVariant>

            {variants.map((variant) => (
                <UiVariant key={variant} label={`${variant} · selectable (tap)`} row>
                    {selectable.map((s) => (
                        <UI.Chip
                            key={s}
                            id={s}
                            label={s}
                            variant={variant}
                            selected={selected.includes(s)}
                            onPress={toggle}
                        />
                    ))}
                </UiVariant>
            ))}
        </UiSection>
    );
};

export default observer(Chips);
