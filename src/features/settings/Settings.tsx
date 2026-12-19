import { observer } from "mobx-react-lite";
import { useRouter } from "expo-router";
import { ArchiveRestore, ChevronRight, CloudSun, CodeSquare, FileDown, Languages, ListChecks, SunMoon } from "@shared/components/icons";
import UI from "@shared/components/ui";
import { ScrollView } from "tamagui";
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
                        icon: ArchiveRestore,
                        title: t("screens.backup.title"),
                        iconAfter: ChevronRight,
                        onPress: () => router.push("/backup"),
                    },
                    {
                        icon: Languages,
                        title: t("screens.languages.title"),
                        iconAfter: ChevronRight,
                        onPress: () => router.push("/settings/language"),
                    },
                    {
                        icon: SunMoon,
                        title: t("screens.theme.title"),
                        iconAfter: ChevronRight,
                        onPress: () => router.push("/settings/theme"),
                    },
                    {
                        icon: CloudSun,
                        title: t("screens.settings.showWeatherFactors"),
                        onPress: () => settings.setShowWeatherFactors(!settings.showWeatherFactors),
                        iconAfter: (
                            <UI.Switch
                                checked={settings.showWeatherFactors}
                                onCheckedChange={(value) => settings.setShowWeatherFactors(value)}
                            />
                        ),
                    },
                    // TODO: show only in dev / debug builds
                    {
                        icon: CodeSquare,
                        title: "UI Kit",
                        iconAfter: ChevronRight,
                        onPress: () => router.push("/dev"),
                    },
                ]}
            />
        </UI.ScreenWrapper>
    );
};

export default observer(Settings);
