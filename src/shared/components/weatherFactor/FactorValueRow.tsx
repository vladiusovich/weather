import React from "react";
import UI from "@shared/components/ui";
import { FactorLevel } from "@utils/factorLevel.helper";
import { FACTOR_LEVEL_COLORS } from "./levelColors";

type Props = {
    label: string;
    /** Small text under the label, e.g. the day's range */
    detail?: string;
    value: string;
    /** Colors the value by a level */
    level?: FactorLevel | null;
};

/**
 * A labelled value on a factor's day card:
 * Day mean                 −4.2°
 * −7° … −1°
 */
const FactorValueRow: React.FC<Props> = ({ label, detail, value, level }) => (
    <UI.XStack gap="$3" items="center">
        <UI.YStack flex={1}>
            <UI.Typo.Text fontSize="$3">{label}</UI.Typo.Text>
            {detail && <UI.Typo.Text fontSize="$1" opacity={0.6}>{detail}</UI.Typo.Text>}
        </UI.YStack>
        <UI.Typo.Text fontSize="$4" fontWeight="600" color={level ? FACTOR_LEVEL_COLORS[level] : undefined}>
            {value}
        </UI.Typo.Text>
    </UI.XStack>
);

export default FactorValueRow;
