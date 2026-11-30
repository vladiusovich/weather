import React, { useState } from "react";
import { observer } from "mobx-react-lite";
import UI from "src/shared/components/ui";
import UiSection, { UiVariant } from "../UiSection";
import { Eye, User2 } from "@tamagui/lucide-icons-2";

const Inputs: React.FC = () => {
    const [search, setSearch] = useState("");

    return (
        <UiSection header="Inputs" description="UI.Input, UI.Searchbar">
            <UiVariant label="Default">
                <UI.Input placeholder="Placeholder" />
            </UiVariant>

            <UiVariant label="With icons">
                <UI.Input iconLeft={User2} placeholder="Username" />
                <UI.Input iconRight={Eye} placeholder="Password" secureTextEntry />
            </UiVariant>

            <UiVariant label="Error">
                <UI.Input placeholder="Invalid value" error />
            </UiVariant>

            <UiVariant label="Disabled">
                <UI.Input placeholder="Disabled" disabled opacity={0.5} />
            </UiVariant>

            <UiVariant label="Searchbar">
                <UI.Searchbar
                    value={search}
                    onValueChange={setSearch}
                    placeholder="Search"
                />
            </UiVariant>
        </UiSection>
    );
};

export default observer(Inputs);
