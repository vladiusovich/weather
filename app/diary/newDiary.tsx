import NewDiaryNote from "src/features/newDiaryNote/NewDiaryNote";
import { Stack, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";

const NewDiaryNoteScreen = () => {
    const { t } = useTranslation();
    const { id } = useLocalSearchParams<{ id?: string }>();

    return (
        <>
            <Stack.Screen
                options={{
                    title: id
                        ? t("screens.newDiaryNote.editHeader")
                        : t("screens.newDiaryNote.header"),
                }}
            />
            <NewDiaryNote noteId={id} />
        </>
    );
};

export default NewDiaryNoteScreen;
