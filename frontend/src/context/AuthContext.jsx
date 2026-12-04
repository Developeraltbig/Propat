import React, { createContext, useContext, useEffect, useState } from "react";
import { propatApi, getStoredToken, setStoredToken } from "../api/propatApi.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setLoading(false);
      return;
    }
    propatApi
      .getMe()
      .then((data) => setUser(data.user))
      .catch(() => setStoredToken(""))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const data = await propatApi.login({ email, password });
    setStoredToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (name, email, password) => {
    const data = await propatApi.register({ name, email, password });
    setStoredToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    setStoredToken("");
    localStorage.removeItem("propat_last_workspace");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
