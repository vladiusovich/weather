import React from "react";
import { observer } from "mobx-react-lite";
import UI from "@shared/components/ui";
import UiSection, { UiVariant } from "../UiSection";

const backgrounds = [
    "background", "surfaceNested", "bottomSheetBg",
    "surfaceCard", "surfacePress", "surfaceField", "surfaceHighlight",
];

const stateBackgrounds = [
    "accent-background", "background-hover",
    "background-press", "background-focus",
];

const scale = Array.from({ length: 11 }, (_, i) => `color-${i + 1}`);

const Swatch: React.FC<{ token: string }> = ({ token }) => (
    <UI.YStack w="31%" gap="1">
        <UI.View
            h={48}
            rounded="4"
            borderWidth={1}
            borderColor="border-color"
            bg={token as never}
        />
        <UI.Typo.Text fontSize="1" color="textMuted" numberOfLines={1}>
            {token}
        </UI.Typo.Text>
    </UI.YStack>
);

const Colors: React.FC = () => {
    return (
        <UiSection header="Colors" description="Theme tokens of the current theme">
            <UiVariant label="Backgrounds" row>
                {backgrounds.map((t) => <Swatch key={t} token={t} />)}
            </UiVariant>

            <UiVariant label="States" row>
                {stateBackgrounds.map((t) => <Swatch key={t} token={t} />)}
            </UiVariant>

            <UiVariant label="Color scale (color-1 – color-11)">
                <UI.XStack rounded="4" overflow="hidden" h={32}>
                    {scale.map((t) => (
                        <UI.View key={t} flex={1} bg={t as never} />
                    ))}
                </UI.XStack>
            </UiVariant>
        </UiSection>
    );
};

export default observer(Colors);
