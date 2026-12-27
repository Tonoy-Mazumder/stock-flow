import { useContext } from "react";
import { AuthContext } from "../context/context";

export default function useAuth() {
  return useContext(AuthContext);
}
