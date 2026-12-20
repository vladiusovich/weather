import React from "react";
import { observer } from "mobx-react-lite";
import UI from "@shared/components/ui";
import UiSection, { UiVariant } from "../UiSection";

const Cards: React.FC = () => {
    return (
        <UiSection header="Card" description="UI.Card, UI.Paper">
            <UiVariant label="Card · bordered">
                <UI.Card borderWidth={1} borderColor="border-color">
                    <UI.Card.Header p="4">
                        <UI.Typo.H6>Header</UI.Typo.H6>
                        <UI.Typo.Text fontSize="2" color="textSecondary">Now available</UI.Typo.Text>
                    </UI.Card.Header>
                    <UI.Card.Footer p="4">
                        <UI.Button flex={1}>Submit</UI.Button>
                    </UI.Card.Footer>
                </UI.Card>
            </UiVariant>

            <UiVariant label="Card · elevated">
                <UI.Card
                    boxShadow="0 2px 8px shadow-color"
                >
                    <UI.Card.Header p="4">
                        <UI.Typo.H6>Elevated</UI.Typo.H6>
                        <UI.Typo.Text fontSize="2" color="textSecondary">With shadow</UI.Typo.Text>
                    </UI.Card.Header>
                </UI.Card>
            </UiVariant>

            <UiVariant label="Paper">
                <UI.Paper bg="surfaceHighlight">
                    <UI.Typo.Text fontSize="2">Paper is the base surface for sections</UI.Typo.Text>
                </UI.Paper>
            </UiVariant>
        </UiSection>
    );
};

export default observer(Cards);
