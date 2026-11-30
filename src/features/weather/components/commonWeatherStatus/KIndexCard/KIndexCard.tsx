import React from "react";
import { useTranslation } from "react-i18next";
import Format from "src/shared/components/format";
import { Magnet } from "@tamagui/lucide-icons-2";
import StatTile from "../statTile/StatTile";

type Props = { value?: number | null };

const KIndexCard: React.FC<Props> = ({ value }) => {
    const { t } = useTranslation();

    if (value == null) {
        return null;
    }

    return (
        <StatTile
            icon={<Magnet size={22} strokeWidth={1.5} />}
            label={t("meteo.glossary.kp_index")}
        >
            <Format.KIndex value={value} fontSize="$7" fontWeight="600" />
        </StatTile>
    );
};

export default KIndexCard;
