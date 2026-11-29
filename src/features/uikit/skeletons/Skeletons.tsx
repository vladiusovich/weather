import React from "react";
import { observer } from "mobx-react-lite";
import UI from "src/shared/components/ui";
import UiSection, { UiVariant } from "../UiSection";

const Skeletons: React.FC = () => {
    return (
        <UiSection header="Skeleton" description="UI.Skeleton">
            <UiVariant label="Heights 16 / 24 / 32">
                <UI.Skeleton height={16} />
                <UI.Skeleton height={24} />
                <UI.Skeleton height={32} />
            </UiVariant>

            <UiVariant label="Card placeholder">
                <UI.Skeleton height={80} />
            </UiVariant>
        </UiSection>
    );
};

export default observer(Skeletons);
