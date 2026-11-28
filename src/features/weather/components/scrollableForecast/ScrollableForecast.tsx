import React from "react";
import UI from "src/shared/components/ui";

interface ScrollableForecastProps {
    header: string | React.ReactNode;
    headerIcon?: React.ReactNode;
    children: React.ReactNode[];
    isLoading?: boolean;
}

const ScrollableForecast: React.FC<ScrollableForecastProps> = ({
    header,
    headerIcon,
    children,
    isLoading = false,
}) => {
    return (
        <UI.Paper px={0}>
            <UI.Loader isLoading={isLoading} />
            {!isLoading && (
                <UI.YStack gap="$3">
                    <UI.XStack gap="$2" items="center" px="$4">
                        {headerIcon}
                        <UI.Typo.Text fontSize="$4" fontWeight="600">
                            {header}
                        </UI.Typo.Text>
                    </UI.XStack>

                    <UI.ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        <UI.XStack gap="$2" px="$4">
                            {children}
                        </UI.XStack>
                    </UI.ScrollView>
                </UI.YStack>
            )}
        </UI.Paper>
    );
};

export default ScrollableForecast;
