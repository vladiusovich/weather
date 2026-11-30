import { useContext } from "react";
import AppContext from "@appInit/appContext/AppStoreContext";

const useAppContext = () => useContext(AppContext);

export default useAppContext;
