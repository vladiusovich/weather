import React from "react";
import { ListItem, ListItemProps as TamaguiListItemProps, SizableText, YGroup } from "tamagui";
import { sizing } from "@theme/sizing";

export type ListItemProps = TamaguiListItemProps;

export interface ListProps {
    items: ListItemProps[];
};

const defaultProps = {
    size: "5",
    // space between the icons and the text
    gap: sizing.sizes["5"].px.icon * 0.4,
    bg: "background04 hover:color4 press:color5",
} as const;

// own texts instead of the ones ListItem creates from strings: in v3 those give the title
// and the subtitle the same size and don't cut a long line on native
const renderTitle = (title: React.ReactNode) => typeof title === "string"
    ? <SizableText size="5" numberOfLines={1}>{title}</SizableText>
    : title;

const renderSubtitle = (subTitle: React.ReactNode) => typeof subTitle === "string"
    ? <SizableText size="4" numberOfLines={1} opacity={0.6}>{subTitle}</SizableText>
    : subTitle;

const List: React.FC<ListProps> = ({ items = [] }) => {
    return (
        // v2: Group no longer passes its radius to the first/last item, so clip the items instead
        <YGroup rounded="7" gap="1" overflow="hidden">
            {items.map((i, index) => {
                return (
                    <YGroup.Item key={(i.id as string | undefined) ?? index}>
                        <ListItem
                            {...defaultProps}
                            {...i}
                            title={renderTitle(i.title)}
                            subTitle={renderSubtitle(i.subTitle)}
                        />
                    </YGroup.Item>
                );
            })}
        </YGroup>
    );
};

export default List;
