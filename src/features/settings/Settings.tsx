import { observer } from "mobx-react-lite";
import { useRouter } from "expo-router";
import { ChevronRight, CloudSun, FileDown, Languages, ListChecks, SunMoon } from "@tamagui/lucide-icons";
import UI from "src/shared/components/ui";
import { ScrollView, Switch } from "tamagui";
import { useTranslation } from "react-i18next";
import useAppContext from "@hooks/useAppContext";

const Settings = () => {
    const { t } = useTranslation();
    const router = useRouter();
    const { appStore } = useAppContext();
    const { settings } = appStore;

    return (
        <UI.ScreenWrapper Component={ScrollView}>
            <UI.List
                items={[
                    {
                        icon: ListChecks,
                        title: t("screens.symptoms.title"),
                        iconAfter: ChevronRight,
                        onPress: () => router.push("/settings/symptoms"),
                    },
                    {
                        icon: FileDown,
                        title: t("screens.export.title"),
                        iconAfter: ChevronRight,
                        onPress: () => router.push("/export"),
                    },
                    {
                        icon: Languages,
                        title: t("screens.languages.title"),
                        iconAfter: ChevronRight,
                        onPress: () => router.push("/settings/language"),
                    },
                    {
                        icon: SunMoon,
                        title: "Theme",
                        iconAfter: ChevronRight,
                        onPress: () => router.push("/settings/theme"),
                    },
                    {
                        icon: CloudSun,
                        title: t("screens.settings.showWeatherFactors"),
                        onPress: () => settings.setShowWeatherFactors(!settings.showWeatherFactors),
                        iconAfter: (
                            <Switch
                                size="$3"
                                checked={settings.showWeatherFactors}
                                onCheckedChange={(value) => settings.setShowWeatherFactors(value)}
                            >
                                <Switch.Thumb animation="quick" />
                            </Switch>
                        ),
                    },
                ]}
            />
        </UI.ScreenWrapper>
    );
};

export default observer(Settings);
