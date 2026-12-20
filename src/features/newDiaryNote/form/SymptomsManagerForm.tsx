import { observer } from "mobx-react-lite";
import React from "react";
import { KeyboardAwareScrollView, KeyboardStickyView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getTokenValue } from "tamagui";
import { getControlHeight } from "@theme/sizing";
import UI from "@shared/components/ui";
import CommentField from "./fields/commentField/CommentField";
import useModalController from "@hooks/useModalController";
import { useTranslation } from "react-i18next";
import SymptomChipsField from "./fields/symptomChipsField/SymptomChipsField";
import Form from "@shared/form/index";
import DateField from "./fields/date/Date";
import ExtendedSymptomsListSheet from "../extendedSymptomsListSheet/ExtendedSymptomsListSheet";
import SelectedSymptomCards from "./fields/selectedSymptoms/SelectedSymptomCards";
import { useFormContext } from "@shared/form/formStore/FormContext";
import NewNoteFormStore from "../store/NewNoteFormStore";

/** Gap between the submit button and the top of the keyboard */
const KEYBOARD_GAP = 8;

const SymptomsManagerForm: React.FC = () => {
    const { t } = useTranslation();
    const { open, onOpen, onClose } = useModalController();
    const newNoteFormStore = useFormContext<NewNoteFormStore>();
    const insets = useSafeAreaInsets();

    const submitHeight = getControlHeight("xl");
    const submitMarginTop = getTokenValue("2", "space");

    return (
        <UI.YStack flex={1}>
            <ExtendedSymptomsListSheet open={open} onClose={onClose} />

            <KeyboardAwareScrollView
                style={{ flex: 1 }}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                // the focused field must stay visible above the button that rides on the keyboard
                bottomOffset={submitHeight + submitMarginTop + KEYBOARD_GAP * 2}
                contentContainerStyle={{ paddingBottom: getTokenValue("4", "space") }}
            >
                {/* order follows how a note is filled: when → what → how strong → notes */}
                <UI.YStack gap={"5"}>
                    <DateField />
                    <SymptomChipsField onPressOpen={onOpen} />
                    <SelectedSymptomCards />
                    <CommentField />
                </UI.YStack>
            </KeyboardAwareScrollView>

            {/*
              Moves up with the keyboard. The screen already reserves `insets.bottom` under the button
              (system nav bar), and that area is covered by the keyboard too — so travel that much less.
            */}
            <KeyboardStickyView offset={{ closed: 0, opened: insets.bottom - KEYBOARD_GAP }}>
                {newNoteFormStore.submitError !== null && (
                    <UI.Typo.Text
                        mt="2"
                        color="red-10"
                        text="center"
                        fontSize="1"
                        accessibilityLiveRegion="polite"
                    >
                        {t("screens.newDiaryNote.errors.saveFailed")}
                    </UI.Typo.Text>
                )}
                <Form.Submit size={"xl"} mt={"2"} loading={newNoteFormStore.isSubmitting}>
                    {newNoteFormStore.isEditing ? t("screens.newDiaryNote.save") : t("screens.newDiaryNote.submit")}
                </Form.Submit>
            </KeyboardStickyView>
        </UI.YStack>
    );
};

export default observer(SymptomsManagerForm);
