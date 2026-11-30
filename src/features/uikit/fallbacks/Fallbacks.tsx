import React from "react";
import { observer } from "mobx-react-lite";
import UI from "src/shared/components/ui";
import UiSection, { UiVariant } from "../UiSection";
import { CloudOff, Inbox } from "@tamagui/lucide-icons-2";

const Fallbacks: React.FC = () => {
    return (
        <UiSection header="FallbackMessage" description="Empty and error states">
            <UiVariant label="Empty">
                <UI.FallbackMessage
                    icon={<Inbox size={32} color="$color10" />}
                    header="No entries yet"
                    description="Add your first record"
                />
            </UiVariant>

            <UI.Separator />

            <UiVariant label="With actions">
                <UI.FallbackMessage
                    icon={<CloudOff size={32} color="$color10" />}
                    header="No connection"
                    description="Check the network and try again"
                    actions={[{ children: "Retry" }]}
                />
            </UiVariant>
        </UiSection>
    );
};

export default observer(Fallbacks);
