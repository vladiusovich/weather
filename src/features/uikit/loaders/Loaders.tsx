import React from "react";
import { observer } from "mobx-react-lite";
import UI from "src/shared/components/ui";
import UiSection, { UiVariant } from "../UiSection";
import { ColorTokens } from "tamagui";

const colors: (ColorTokens | undefined)[] = [undefined, "$green9", "$red9"];
const sizes: ("small" | "large")[] = ["small", "large"];

const Loaders: React.FC = () => {
    return (
        <UiSection header="Loader" description="UI.Loader">
            {sizes.map((size) => (
                <UiVariant key={size} label={size} row>
                    {colors.map((color) => (
                        <UI.View key={color ?? "default"} width={48} height={48}>
                            <UI.Loader isLoading size={size} color={color} />
                        </UI.View>
                    ))}
                </UiVariant>
            ))}
        </UiSection>
    );
};

export default observer(Loaders);
