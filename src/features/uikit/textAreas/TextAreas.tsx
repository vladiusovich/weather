import React from "react";
import { observer } from "mobx-react-lite";
import UI from "src/shared/components/ui";
import UiSection, { UiVariant } from "../UiSection";

const TextAreas: React.FC = () => {
    return (
        <UiSection header="TextArea" description="UI.TextArea">
            <UiVariant label="Default">
                <UI.TextArea
                    placeholder="Type comment here if you want..."
                    maxLength={150}
                />
            </UiVariant>

            <UiVariant label="Disabled">
                <UI.TextArea placeholder="Disabled" disabled opacity={0.5} />
            </UiVariant>
        </UiSection>
    );
};

export default observer(TextAreas);
