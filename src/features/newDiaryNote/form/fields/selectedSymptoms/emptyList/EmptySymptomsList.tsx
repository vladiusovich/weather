import { observer } from "mobx-react-lite";
import React from "react";
import UI from "@shared/components/ui";
import { useFormContext } from "@shared/form/formStore/FormContext";
import { useTranslation } from "react-i18next";
import NewNoteFormStore from "../../../../store/NewNoteFormStore";

const EmptySymptomsList: React.FC = () => {
    const { t } = useTranslation();
    const newNoteFormStore = useFormContext<NewNoteFormStore>();

    const error = newNoteFormStore.errors.symptoms;

    return (
        <UI.View
            rounded={15}
            minH={120}
            borderWidth={"1"}
            borderColor={error ? "red-4" : "border-color"}
            borderStyle="dotted"
        >
            <UI.YStack flex={1} justify={"center"} items={"center"}>
                <UI.Typo.Text fontSize="2" color={error ? "red-9" : "textFaint"} text="center" px="4">
                    {error ?? t("screens.newDiaryNote.selectedSymptomsSection.emptyList")}
                </UI.Typo.Text>
            </UI.YStack>
        </UI.View>
    );
};

export default observer(EmptySymptomsList);
