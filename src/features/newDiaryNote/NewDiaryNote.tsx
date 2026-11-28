import React, { useRef } from "react";
import { observer } from "mobx-react-lite";
import useCreateForm from "@hooks/useCreateForm";
import NewNoteFormStore from "./store/NewNoteFormStore";
import { useRouter } from "expo-router";
import useCallbackIf from "@hooks/useCallbackIf";
import Form from "@shared/form/index";
import SymptomsManagerForm from "./form/SymptomsManagerForm";
import UI from "@shared/components/ui";

interface NewDiaryNoteProps {
    /** When set, the form edits this existing note instead of creating a new one */
    noteId?: string;
}

const NewDiaryNote: React.FC<NewDiaryNoteProps> = ({ noteId }) => {
    const newNoteFormStore = useCreateForm(NewNoteFormStore, noteId);
    const router = useRouter();
    const navigated = useRef(false);

    useCallbackIf(newNoteFormStore.isSubmitted, () => {
        // the effect re-runs on every render while submitted: navigate once
        if (navigated.current) return;
        navigated.current = true;

        if (newNoteFormStore.isEditing) {
            router.back();
            return;
        }

        router.replace("/diary/success");
    });

    return (
        <UI.ScreenWrapper>
            <Form.Provider form={newNoteFormStore}>
                <SymptomsManagerForm />
            </Form.Provider>
        </UI.ScreenWrapper>
    );
};

export default observer(NewDiaryNote);
