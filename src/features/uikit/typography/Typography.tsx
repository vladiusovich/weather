import React from "react";
import { observer } from "mobx-react-lite";
import UI from "src/shared/components/ui";
import UiSection from "../UiSection";

type TypoKey = keyof typeof UI.Typo;
const typo = Object.keys(UI.Typo) as TypoKey[];

const Typography: React.FC = () => {
    return (
        <UiSection header="Typography" description="UI.Typo.*">
            <UI.YStack gap="$2">
                {typo.map((t, i) => {
                    // all Typo components share Text props; the union of their types is too wide for TS
                    const C = UI.Typo[t] as typeof UI.Typo.Text;
                    return (
                        <React.Fragment key={t}>
                            {i > 0 && <UI.Separator />}
                            <UI.XStack items="center" justify="space-between" gap="$3">
                                <C numberOfLines={1}>Weather</C>
                                <UI.Typo.Text fontSize="$2" color="$color10">{t}</UI.Typo.Text>
                            </UI.XStack>
                        </React.Fragment>
                    );
                })}
            </UI.YStack>
        </UiSection>
    );
};

export default observer(Typography);
