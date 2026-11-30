import React from "react";
import { ListItem, ListItemProps as TamaguiListItemProps, YGroup } from "tamagui";

export type ListItemProps = TamaguiListItemProps;

export interface ListProps {
    items: ListItemProps[];
};

const defaultProps = {
    size: "$5",
    bg: "$background04",
    // hoverTheme: true,
    // pressTheme: true,
} as const;

const List: React.FC<ListProps> = ({ items = [] }) => {
    return (
        // v2: Group no longer passes its radius to the first/last item, so clip the items instead
        <YGroup rounded={"$7"} gap={"$1"} overflow="hidden">
            {items.map((i, index) => {
                return (
                    <YGroup.Item key={(i.id as string | undefined) ?? index}>
                        <ListItem {...defaultProps} {...i} />
                    </YGroup.Item>
                );
            })}
        </YGroup>
    );
};

export default List;
