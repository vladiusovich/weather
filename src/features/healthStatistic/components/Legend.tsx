import React from "react";
import UI from "@shared/components/ui";

type Props = {
    items: { label: string; color: string }[];
};

const Legend: React.FC<Props> = ({ items }) => (
    <UI.XStack gap="3">
        {items.map(i => (
            <UI.XStack key={i.label} gap="1-5" items="center">
                <UI.View w={12} h={3} rounded={2} bg={i.color as any} />
                <UI.Typo.Text fontSize="1" color="textMuted">{i.label}</UI.Typo.Text>
            </UI.XStack>
        ))}
    </UI.XStack>
);

export default Legend;
