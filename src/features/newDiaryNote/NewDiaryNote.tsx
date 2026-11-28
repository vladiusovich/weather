import React, { useRef } from "react";
import { observer } from "mobx-react-lite";
import * as Haptics from "expo-haptics";
import { useTranslation } from "react-i18next";
import useCreateForm from "@hooks/useCreateForm";
import useAppContext from "@hooks/useAppContext";
import NewNoteFormStore from "./store/NewNoteFormStore";
import { useRouter } from "expo-router";
import useCallbackIf from "@hooks/useCallbackIf";
import Form from "@shared/form/index";
import SymptomsManagerForm from "./form/SymptomsManagerForm";
import UI from "@shared/components/ui";
import useDiscardGuard from "./hooks/useDiscardGuard";

interface NewDiaryNoteProps {
    /** When set, the form edits this existing note instead of creating a new one */
    noteId?: string;
}

const NewDiaryNote: React.FC<NewDiaryNoteProps> = ({ noteId }) => {
    const { t } = useTranslation();
    const { appStore } = useAppContext();
    const newNoteFormStore = useCreateForm(NewNoteFormStore, noteId);
    const router = useRouter();
    const navigated = useRef(false);

    const guard = useDiscardGuard(
        newNoteFormStore.isDirty && !newNoteFormStore.isSubmitting && !newNoteFormStore.isSubmitted,
    );

    useCallbackIf(newNoteFormStore.isSubmitted, () => {
        // the effect re-runs on every render while submitted: navigate once
        if (navigated.current) return;
        navigated.current = true;

        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => { });
        appStore.diary.history.notify(newNoteFormStore.isEditing ? "updated" : "created");
        router.back();
    });

    return (
        // keyboard handling lives in SymptomsManagerForm (react-native-keyboard-controller)
        <UI.ScreenWrapper>
            <Form.Provider form={newNoteFormStore}>
                <SymptomsManagerForm />
            </Form.Provider>

            <UI.ConfirmSheet
                open={guard.open}
                title={t("screens.newDiaryNote.discard.title")}
                description={t("screens.newDiaryNote.discard.description")}
                confirmText={t("screens.newDiaryNote.discard.confirm")}
                cancelText={t("screens.newDiaryNote.discard.cancel")}
                destructive
                onConfirm={guard.discard}
                onClose={guard.stay}
            />
        </UI.ScreenWrapper>
    );
};

export default observer(NewDiaryNote);
