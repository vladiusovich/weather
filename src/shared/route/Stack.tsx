import { Stack as NativeStack } from "expo-router";
import React from "react";
import { useTheme } from "tamagui";
import { useTranslation } from "react-i18next";
import useHeaderOptions from "./useHeaderOptions";

interface StackProps {
    children?: React.ReactNode;
}

const Stack: React.FC<StackProps> = ({
    children,
}) => {
    const { t } = useTranslation();
    const theme = useTheme();
    const headerOptions = useHeaderOptions();

    return (
        <NativeStack
            screenOptions={{
                ...headerOptions,
                animation: "none",
                title: t("common.appName"),
                contentStyle: {
                    backgroundColor: theme.background?.val,
                },
            }}
        >
            {children}
        </NativeStack>
    );
};

export default Stack;
