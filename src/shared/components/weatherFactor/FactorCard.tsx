import React, { PropsWithChildren } from "react";
import { Href, useRouter } from "expo-router";
import { ChevronRight } from "@shared/components/icons";
import UI from "@shared/components/ui";

type Props = PropsWithChildren<{
    icon: React.ReactNode;
    title: string;
    /** The current value on the right of the title */
    value: React.ReactNode;
    /** The factor's screen */
    href: Href;
}>;

/**
 * Card of a weather factor on the weather screen; opens the factor's screen on press.
 * ┌─────────────────────────────────────────┐
 * │ ◔ Pressure                 758 mm Hg  › │
 * │ (children: one FactorDayRow per day)     │
 * └─────────────────────────────────────────┘
 */
const FactorCard: React.FC<Props> = ({ icon, title, value, href, children }) => {
    const router = useRouter();

    return (
        <UI.Paper gap="2-5" onPress={() => router.push(href)} opacity="1 press:0.7">
            <UI.XStack gap="2" items="center">
                {icon}
                <UI.Typo.Text flex={1} fontSize="2" fontWeight="600">{title}</UI.Typo.Text>
                {value}
                <ChevronRight size={20} style={{ opacity: 0.5 }} />
            </UI.XStack>
            {children}
        </UI.Paper>
    );
};

export default FactorCard;
