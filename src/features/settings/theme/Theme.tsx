import { observer } from "mobx-react-lite";
import { ScrollView } from "tamagui";
import { useTranslation } from "react-i18next";
import { Check, Moon, Smartphone, Sun } from "@tamagui/lucide-icons-2";
import UI, { ListItemProps } from "src/shared/components/ui";
import useAppContext from "@hooks/useAppContext";
import useChangeTheme from "@hooks/useChangeTheme";
import { THEME_MODES, ThemeMode } from "src/appStore/settings/AppSettingsStore";

const ICONS: Record<ThemeMode, ListItemProps["icon"]> = {
    system: Smartphone,
    light: Sun,
    dark: Moon,
};

const Theme = observer(() => {
    const { t } = useTranslation();
    const { appStore } = useAppContext();
    const { settings } = appStore;
    const { changeTheme, isLoading } = useChangeTheme();

    const items: ListItemProps[] = THEME_MODES.map((mode) => ({
        icon: ICONS[mode],
        title: t(`screens.theme.modes.${mode}`),
        onPress: () => changeTheme(mode),
        iconAfter: settings.themeMode === mode ? Check : null,
    }));

    return (
        <>
            <UI.Loader fullScreen isLoading={isLoading} />
            <UI.ScreenWrapper Component={ScrollView}>
                <UI.List items={items} />
            </UI.ScreenWrapper>
        </>
    );
});

export default Theme;
