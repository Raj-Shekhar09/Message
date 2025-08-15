import { createContext } from "react";

const Ct = createContext({
  store: {},
  updstore: () => {}
});

export default Ct;