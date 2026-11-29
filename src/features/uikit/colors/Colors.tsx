import React from "react";
import { observer } from "mobx-react-lite";
import UI from "src/shared/components/ui";
import UiSection, { UiVariant } from "../UiSection";

const backgrounds = [
    "background", "background0", "background02",
    "background04", "background06", "background08",
];

const stateBackgrounds = [
    "accentBackground", "backgroundHover",
    "backgroundPress", "backgroundFocus",
];

const scale = Array.from({ length: 12 }, (_, i) => `color${i + 1}`);

const Swatch: React.FC<{ token: string }> = ({ token }) => (
    <UI.YStack width="31%" gap="$1">
        <UI.View
            height={48}
            rounded="$4"
            borderWidth={1}
            borderColor="$borderColor"
            bg={`$${token}` as never}
        />
        <UI.Typo.Text fontSize="$1" color="$color10" numberOfLines={1}>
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

            <UiVariant label="Color scale ($color1 – $color12)">
                <UI.XStack rounded="$4" overflow="hidden" height={32}>
                    {scale.map((t) => (
                        <UI.View key={t} flex={1} bg={`$${t}` as never} />
                    ))}
                </UI.XStack>
            </UiVariant>
        </UiSection>
    );
};

export default observer(Colors);
