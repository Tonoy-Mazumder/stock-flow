import { useEffect, useState } from "react";
import { AuthContext } from "./context";
import api from "../api/axios";


export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem("token")));

  useEffect(() => {
    if (!localStorage.getItem("token")) return;
    api.get("/auth/profile")
      .then((res) => setUser(res.data.data))
      .catch(() => localStorage.removeItem("token"))
      .finally(() => setLoading(false));
  }, []);

  const login = async (form) => {
    const { data } = await api.post("/auth/login", form);
    localStorage.setItem("token", data.data.token);
    setUser(data.data.user);
  };

  const logout = () => {
    api.post("/auth/logout").catch(() => {});
    localStorage.removeItem("token");
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}
