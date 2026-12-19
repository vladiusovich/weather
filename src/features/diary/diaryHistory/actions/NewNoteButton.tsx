import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Plus } from "@shared/components/icons";
import { useTranslation } from "react-i18next";
import UI from "@shared/components/ui";
import React from "react";
import { useRouter } from "expo-router";
import { useScreenBottomInset } from "@shared/components/ui/layoutWrapper/LayoutWrapper";

/** Height of the button (size "xl" is 48px) — lists reserve this much extra space so the last card isn't covered */
export const NEW_NOTE_BUTTON_SPACE = 48 + 20;

const NewNoteButton: React.FC = () => {
    const router = useRouter();
    const { t } = useTranslation();
    const insets = useSafeAreaInsets();
    // sits above the floating tab bar (the inset already includes the system nav bar)
    const bottomInset = useScreenBottomInset();

    return (
        <UI.Button
            position="absolute"
            size="xl"
            b={bottomInset + 8}
            r={insets.right + 20}
            square
            rounded={"10"}
            bg={"accent-background"}
            boxShadow="0 2px 4px shadow-color"
            accessibilityLabel={t("screens.diary.addNote")}
            accessibilityRole="button"
            onPress={() => router.push("/diary/newDiary")}
        >
            <Plus size={26} color="accent-color" />
        </UI.Button>
    );
};

export default NewNoteButton;
