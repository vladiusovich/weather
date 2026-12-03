import React from "react";
import UI from "@shared/components/ui";
import { TextStyle } from "tamagui";
import { formatKp } from "@utils/kp.helper";

type KIndexProps = {
    value?: number | null;
} & TextStyle;

const KIndex: React.FC<KIndexProps> = ({ value, ...props }) => {
    if (value == null) {
        return null;
    }

    return (
        <UI.XStack gap='$1' items={"baseline"}>
            {/* thirds notation: 2.33 -> "2+" */}
            <UI.Typo.Text {...props}>{formatKp(value)}</UI.Typo.Text>
            <UI.Typo.Text fontSize='$1'>Kp</UI.Typo.Text>
        </UI.XStack>
    );
};

export default KIndex;
