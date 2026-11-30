import { useEffect } from "react";

const useCallbackIf = (
    state: boolean,
    callback: () => void
) => {
    useEffect(() => {
        if (state) {
            callback();
        }
    }, [callback, state]);
};

export default useCallbackIf;
