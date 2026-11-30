import UI from "src/shared/components/ui";
import React from "react";
import { Smile } from "@tamagui/lucide-icons-2";
import { useTranslation } from "react-i18next";

const FeelingGood: React.FC = () => {
    const { t } = useTranslation();

    return (
        <UI.XStack>
            <UI.XStack
                items="center"
                gap="$2"
                px="$3"
                py="$2"
                rounded={24}
                bg="$green3"
            >
                <Smile size={14} color="$green10" />
                <UI.Typo.Text fontSize="$2" color="$green11">
                    {t("screens.diary.noSymptoms")}
                </UI.Typo.Text>
            </UI.XStack>
        </UI.XStack>
    );
};

export default FeelingGood;
