import { styled, withStaticProperties } from "tamagui";
import { CardFooter, CardFrame, CardHeader } from "tamagui/unstyled";

const StyledCard = styled(CardFrame, {
    bg: "color2",
    rounded: "4",
});

const Card = withStaticProperties(StyledCard, {
    Header: CardHeader,
    Footer: CardFooter,
});

export default Card;
