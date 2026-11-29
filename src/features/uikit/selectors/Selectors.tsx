import React from "react";
import { observer } from "mobx-react-lite";
import UI from "src/shared/components/ui";
import UiSection, { UiVariant } from "../UiSection";
import { range } from "@utils/array.helper";

const options = range(1, 25, 1).map((s) => ({
    name: `Label ${s}`,
    value: s.toString(),
}));

const Selectors: React.FC = () => {
    return (
        <UiSection header="Selector" description="UI.Selector">
            <UiVariant label="With placeholder">
                <UI.Selector
                    name="selectorKit"
                    options={options}
                    label="Selector label"
                    placeholder="Choose an option"
                />
            </UiVariant>

            <UiVariant label="With default value">
                <UI.Selector
                    name="selectorKitDefault"
                    options={options}
                    label="Selector label"
                    defaultValue="3"
                />
            </UiVariant>

            <UiVariant label="Disabled">
                <UI.Selector
                    name="selectorKitDisabled"
                    options={options}
                    placeholder="Disabled"
                    disabled
                />
            </UiVariant>
        </UiSection>
    );
};

export default observer(Selectors);
