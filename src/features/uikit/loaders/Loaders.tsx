import React from "react";
import { observer } from "mobx-react-lite";
import UI from "@shared/components/ui";
import UiSection, { UiVariant } from "../UiSection";
import { ColorTokens } from "tamagui";

const colors: (ColorTokens | undefined)[] = [undefined, "green-9", "red-9"];
const sizes: ("small" | "large")[] = ["small", "large"];

const Loaders: React.FC = () => {
    return (
        <UiSection header="Loader" description="UI.Loader">
            {sizes.map((size) => (
                <UiVariant key={size} label={size} row>
                    {colors.map((color) => (
                        <UI.View key={color ?? "default"} w={48} h={48}>
                            <UI.Loader isLoading size={size} color={color} />
                        </UI.View>
                    ))}
                </UiVariant>
            ))}
        </UiSection>
    );
};

export default observer(Loaders);
