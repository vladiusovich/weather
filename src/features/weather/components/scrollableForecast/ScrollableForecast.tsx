import React from "react";
import UI from "@shared/components/ui";

interface ScrollableForecastProps {
    header: string | React.ReactNode;
    headerIcon?: React.ReactNode;
    /** Small text on the right of the header */
    hint?: string;
    children: React.ReactNode[];
    isLoading?: boolean;
}

const ScrollableForecast: React.FC<ScrollableForecastProps> = ({
    header,
    headerIcon,
    hint,
    children,
    isLoading = false,
}) => {
    return (
        <UI.Paper px={0}>
            <UI.Loader isLoading={isLoading} />
            {!isLoading && (
                <UI.YStack gap="3">
                    <UI.XStack gap="2" items="center" px="4">
                        {headerIcon}
                        <UI.Typo.Text flex={1} fontSize="2" fontWeight="600">
                            {header}
                        </UI.Typo.Text>
                        {hint && <UI.Typo.Text fontSize="1" color="textMuted">{hint}</UI.Typo.Text>}
                    </UI.XStack>

                    <UI.ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        <UI.XStack gap="2" px="4">
                            {children}
                        </UI.XStack>
                    </UI.ScrollView>
                </UI.YStack>
            )}
        </UI.Paper>
    );
};

export default ScrollableForecast;
