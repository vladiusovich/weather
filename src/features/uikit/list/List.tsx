import React from "react";
import { observer } from "mobx-react-lite";
import UI from "src/shared/components/ui";
import { ChevronRight, Cloud, Moon, Star, Sun } from "@tamagui/lucide-icons-2";
import UiSection from "../UiSection";

const List: React.FC = () => {
    return (
        <UiSection header="List" description="UI.List">
            <UI.List items={[
                { icon: Star, title: "Icon, subtitle, chevron", subTitle: "Twinkles", iconAfter: ChevronRight },
                { icon: Cloud, title: "Icon only" },
                { title: "No icon", subTitle: "Just text" },
                { icon: Moon, title: "Moon", iconAfter: ChevronRight },
                { icon: Sun, title: "Sun", subTitle: "Bright" },
            ]}
            />
        </UiSection>
    );
};

export default observer(List);
