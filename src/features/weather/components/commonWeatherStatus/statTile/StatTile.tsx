import React from "react";
import UI from "@shared/components/ui";

type Props = {
    children: React.ReactNode;
    /** Share of the row's width next to the other tiles */
    flex?: number;
    /** What the tile shows, for screen readers: there is no visible label */
    accessibilityLabel: string;
    onPress: () => void;
};

/** Slim pressable tile with one line of content (Kp, sun times), placed in a row with the others */
const StatTile: React.FC<Props> = ({ children, flex = 1, accessibilityLabel, onPress }) => (
    <UI.Paper
        flex={flex}
        flexDirection="row"
        px="3"
        py="3"
        gap="2"
        items="center"
        justify="center"
        pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
    >
        {children}
    </UI.Paper>
);

export default StatTile;
