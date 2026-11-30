import React from "react";
import { observer } from "mobx-react-lite";
import UI from "src/shared/components/ui";
import UiSection, { UiVariant } from "../UiSection";

const Cards: React.FC = () => {
    return (
        <UiSection header="Card" description="UI.Card, UI.Paper">
            <UiVariant label="Card · bordered">
                <UI.Card borderWidth={1} borderColor="$borderColor">
                    <UI.Card.Header p="$4">
                        <UI.Typo.H6>Header</UI.Typo.H6>
                        <UI.Typo.Text color="$color11">Now available</UI.Typo.Text>
                    </UI.Card.Header>
                    <UI.Card.Footer p="$4">
                        <UI.Button flex={1}>Submit</UI.Button>
                    </UI.Card.Footer>
                </UI.Card>
            </UiVariant>

            <UiVariant label="Card · elevated">
                <UI.Card
                    size="$4"
                    elevation={4}
                    shadowColor="$shadowColor"
                    shadowOpacity={0.2}
                    shadowRadius={8}
                    shadowOffset={{ width: 0, height: 2 }}
                >
                    <UI.Card.Header p="$4">
                        <UI.Typo.H6>Elevated</UI.Typo.H6>
                        <UI.Typo.Text color="$color11">With shadow</UI.Typo.Text>
                    </UI.Card.Header>
                </UI.Card>
            </UiVariant>

            <UiVariant label="Paper">
                <UI.Paper bg="$background06">
                    <UI.Typo.Text>Paper is the base surface for sections</UI.Typo.Text>
                </UI.Paper>
            </UiVariant>
        </UiSection>
    );
};

export default observer(Cards);
