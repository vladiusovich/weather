import React from "react";
import { ChevronRight } from "@tamagui/lucide-icons";
import UI from "src/shared/components/ui";

type Props = {
    icon?: React.ReactNode;
    label?: string;
    children: React.ReactNode;
    /** When set, the tile is pressable and shows a chevron */
    onPress?: () => void;
};

/**
 * Small square-ish tile for a single metric (humidity, Kp, sun times...).
 * All tiles share the same min height, so the row always looks even.
 */
const StatTile: React.FC<Props> = ({ icon, label, children, onPress }) => {
    return (
        <UI.Paper
            flex={1}
            p="$3"
            minH={104}
            gap="$1.5"
            items="center"
            justify="center"
            onPress={onPress}
            pressStyle={onPress ? { opacity: 0.7 } : undefined}
        >
            {icon}
            {children}
            {label && (
                <UI.Typo.Text fontSize="$1" opacity={0.7} numberOfLines={1}>
                    {label}
                </UI.Typo.Text>
            )}
        </UI.Paper>
    );
};

export default StatTile;
