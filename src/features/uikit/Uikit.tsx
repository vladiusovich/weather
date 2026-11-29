import React from "react";
import { observer } from "mobx-react-lite";
import UI from "src/shared/components/ui";
import { ScrollView } from "tamagui";
import { UiGroup } from "./UiSection";
import Typography from "./typography/Typography";
import Loaders from "./loaders/Loaders";
import Cards from "./cards/Cards";
import Skeletons from "./skeletons/Skeletons";
import Selectors from "./selectors/Selectors";
import Buttons from "./buttons/Buttons";
import Overlays from "./overlays/Overlays";
import TextAreas from "./textAreas/TextAreas";
import Checkboxes from "./checkboxes/Checkboxes";
import Switches from "./switches/Switches";
import Sliders from "./sliders/Sliders";
import Chips from "./chips/Chips";
import Inputs from "./inputs/Inputs";
import Datepicker from "./inputs/Datepicker";
import List from "./list/List";
import Colors from "./colors/Colors";
import Fallbacks from "./fallbacks/Fallbacks";

const Uikit = () => {
    return (
        <UI.ScreenWrapper Component={ScrollView}>
            <UI.YStack gap="$6" py="$4">
                <UiGroup title="Foundations">
                    <Colors />
                    <Typography />
                </UiGroup>

                <UiGroup title="Actions">
                    <Buttons />
                    <Chips />
                </UiGroup>

                <UiGroup title="Inputs">
                    <Inputs />
                    <TextAreas />
                    <Checkboxes />
                    <Switches />
                    <Selectors />
                    <Datepicker />
                    <Sliders />
                </UiGroup>

                <UiGroup title="Overlays">
                    <Overlays />
                </UiGroup>

                <UiGroup title="Feedback">
                    <Loaders />
                    <Skeletons />
                    <Fallbacks />
                </UiGroup>

                <UiGroup title="Data display">
                    <List />
                    <Cards />
                </UiGroup>
            </UI.YStack>
        </UI.ScreenWrapper>
    );
};

export default observer(Uikit);
