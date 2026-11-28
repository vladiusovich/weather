import { useEffect, useState } from "react";
import dayjs, { Dayjs } from "dayjs";

/** Current time, re-rendered every `intervalMs` (default 30s). */
export const useNow = (intervalMs = 30_000): Dayjs => {
    const [now, setNow] = useState(() => dayjs());

    useEffect(() => {
        const id = setInterval(() => setNow(dayjs()), intervalMs);
        return () => clearInterval(id);
    }, [intervalMs]);

    return now;
};
