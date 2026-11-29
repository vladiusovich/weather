import React from "react";
import { observer } from "mobx-react-lite";
import UI from "src/shared/components/ui";

interface UiSectionProps {
    header: string;
    description?: string;
    children: React.ReactNode;
}

/** Titled block for one component of the UI kit */
const UiSection: React.FC<UiSectionProps> = ({
    header,
    description,
    children,
}) => {
    return (
        <UI.View px="$2" py="$2">
            <UI.YStack gap="$4">
                <UI.YStack gap="$1">
                    <UI.Typo.H6>{header}</UI.Typo.H6>
                    {description && (
                        <UI.Typo.Text fontSize="$3" color="$color10">
                            {description}
                        </UI.Typo.Text>
                    )}
                </UI.YStack>
                {children}
            </UI.YStack>
        </UI.View>
    );
};

interface UiVariantProps {
    label: string;
    /** Lay children out in a wrapping row instead of a column */
    row?: boolean;
    children: React.ReactNode;
}

/** One labeled variant inside a section */
export const UiVariant: React.FC<UiVariantProps> = ({ label, row = false, children }) => {
    const Stack = row ? UI.XStack : UI.YStack;

    return (
        <UI.YStack gap="$2">
            <UI.Typo.Text fontSize="$2" color="$color10" textTransform="uppercase" letterSpacing={0.5}>
                {label}
            </UI.Typo.Text>
            <Stack gap="$2" {...(row ? { flexWrap: "wrap", items: "center" } : {})}>
                {children}
            </Stack>
        </UI.YStack>
    );
};

interface UiGroupProps {
    title: string;
    children: React.ReactNode;
}

/** Group of related sections on the UI kit page */
export const UiGroup: React.FC<UiGroupProps> = ({ title, children }) => {
    return (
        <UI.YStack gap="$3">
            <UI.Typo.H5 px="$2" color="$color11">{title}</UI.Typo.H5>
            {children}
        </UI.YStack>
    );
};

export default observer(UiSection);
