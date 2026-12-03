import React, { useState } from "react";
import UI from "@shared/components/ui";
import { useFormContext } from "@shared/form/formStore/FormContext";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import Form from "@shared/form/index";
import ExtendedSymptomsList from "./fields/extendedSymptomsList/ExtendedSymptomsList";
import NewNoteFormStore from "../store/NewNoteFormStore";

interface Props {
    open: boolean;
    onClose: () => void;
}

const ExtendedSymptomsListSheet: React.FC<Props> = ({
    open,
    onClose,
}) => {
    const { t } = useTranslation();
    const newNoteFormStore = useFormContext<NewNoteFormStore>();
    const [searchingValue, setSearchingValue] = useState("");

    const close = () => {
        setSearchingValue("");
        onClose();
    };

    return (
        <UI.SheetView
            open={open}
            onClose={close}
            snapPoints={[70, 85]}
        >
            <Form.Provider form={newNoteFormStore}>
                <UI.YStack gap={"$3"} flex={1}>
                    <UI.Typo.H6>
                        {t("screens.newDiaryNote.extendedSymptomsList.header")}
                    </UI.Typo.H6>
                    <UI.Searchbar
                        placeholder={t("screens.newDiaryNote.fields.searchSymptom.placeholder")}
                        onValueChange={setSearchingValue}
                        value={searchingValue}
                        bg={"$background06"}
                    />
                    <UI.ScrollView flex={1} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                        <ExtendedSymptomsList
                            searchingValue={searchingValue}
                            // the new symptom is already selected: clear the query to show the full list again
                            onSymptomAdded={() => setSearchingValue("")}
                        />
                    </UI.ScrollView>
                </UI.YStack>
            </Form.Provider>
        </UI.SheetView>
    );
};

export default observer(ExtendedSymptomsListSheet);
