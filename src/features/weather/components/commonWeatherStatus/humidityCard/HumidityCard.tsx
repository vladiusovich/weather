import React from "react";
import { useTranslation } from "react-i18next";
import Format from "src/shared/components/format";
import { Droplet } from "@tamagui/lucide-icons-2";
import StatTile from "../statTile/StatTile";

type Props = { value?: number };

const HumidityCard: React.FC<Props> = ({ value }) => {
    const { t } = useTranslation();

    return (
        <StatTile
            icon={<Droplet size={22} strokeWidth={1.5} />}
            label={t("meteo.glossary.relative_humidity_2m")}
        >
            <Format.Humidity fontSize="$7" fontWeight="600" value={value} hideIcon />
        </StatTile>
    );
};

export default HumidityCard;
