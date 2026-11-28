import React from "react";
import { AppContextType } from "../types/AppContextType";

const AppContext = React.createContext<AppContextType>(
    null as unknown as AppContextType,
);

export default AppContext;
