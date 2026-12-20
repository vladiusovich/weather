import React from "react";
import { useColorScheme } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useTranslation } from "react-i18next";
import { TamaguiProvider, Theme } from "tamagui";
import config from "../../../tamagui.config";
import { AlertCircle } from "@shared/components/icons";
import UI from "@shared/components/ui";

interface StartupErrorProps {
    isRetrying: boolean;
    onRetry: () => void;
}

/**
 * Shown instead of the app when it could not start (e.g. a failed DB migration).
 * Has its own theme provider: the app's one needs the settings store, which doesn't exist yet.
 */
const StartupError: React.FC<StartupErrorProps> = ({ isRetrying, onRetry }) => {
    const { t } = useTranslation();
    const theme = useColorScheme() === "light" ? "light" : "dark";

    return (
        <TamaguiProvider config={config} defaultTheme={theme}>
            <Theme name={theme}>
                <StatusBar style={theme === "dark" ? "light" : "dark"} />
                <UI.YStack flex={1} px="4" bg="background">
                    <UI.FallbackMessage
                        icon={<AlertCircle size={56} color="textMuted" />}
                        header={t("startupError.header")}
                        description={
                            <UI.Typo.Text fontSize="2" text="center" color="textMuted">
                                {t("startupError.description")}
                            </UI.Typo.Text>
                        }
                        actions={[{
                            children: t("startupError.retry"),
                            onPress: onRetry,
                            loading: isRetrying,
                            mt: "3",
                        }]}
                    />
                </UI.YStack>
            </Theme>
        </TamaguiProvider>
    );
};

export default StartupError;
