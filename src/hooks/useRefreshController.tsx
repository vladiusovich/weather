import { useState } from "react";

const useRefreshController = (
    refreshCallback: () => Promise<void>
) => {
    const [refreshing, setRefreshing] = useState(false);

    const handleRefresh = async () => {
        setRefreshing(true);
        try {
            await refreshCallback();
        } finally {
            setRefreshing(false);
        }
    };

    return {
        refreshing,
        handleRefresh,
    };
};

export default useRefreshController;
