import React from "react";
import UI from "src/shared/components/ui";

type Props = {
    items: { label: string; color: string }[];
};

const Legend: React.FC<Props> = ({ items }) => (
    <UI.XStack gap="$3">
        {items.map(i => (
            <UI.XStack key={i.label} gap="$1.5" items="center">
                <UI.View width={12} height={3} rounded={2} bg={i.color as any} />
                <UI.Typo.Text fontSize="$2" color="$color10">{i.label}</UI.Typo.Text>
            </UI.XStack>
        ))}
    </UI.XStack>
);

export default Legend;
