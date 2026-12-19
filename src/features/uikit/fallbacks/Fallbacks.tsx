import React from "react";
import { observer } from "mobx-react-lite";
import UI from "@shared/components/ui";
import UiSection, { UiVariant } from "../UiSection";
import { CloudOff, Inbox } from "@shared/components/icons";

const Fallbacks: React.FC = () => {
    return (
        <UiSection header="FallbackMessage" description="Empty and error states">
            <UiVariant label="Empty">
                <UI.FallbackMessage
                    icon={<Inbox size={32} color="textMuted" />}
                    header="No entries yet"
                    description="Add your first record"
                />
            </UiVariant>

            <UI.Separator />

            <UiVariant label="With actions">
                <UI.FallbackMessage
                    icon={<CloudOff size={32} color="textMuted" />}
                    header="No connection"
                    description="Check the network and try again"
                    actions={[{ children: "Retry" }]}
                />
            </UiVariant>
        </UiSection>
    );
};

export default observer(Fallbacks);
