import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../api";
const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);
function saved() {
  try {
    return localStorage.getItem("token") ? JSON.parse(localStorage.getItem("user")) : null;
  } catch {
    return null;
  }
}
export function clearStoredSession() {
  localStorage.removeItem("user");
  localStorage.removeItem("token");
}
export function AuthProvider({ children }) {
  const [user, setUser] = useState(saved);
  function logout() {
    clearStoredSession();
    setUser(null);
  }
  useEffect(() => {
    window.addEventListener("session-ended", logout);
    // Never let a tab continue using another account's newly written token.
    const sync = (event) => {
      if (event.key === "token" || event.key === null) window.location.reload();
    };
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("session-ended", logout);
      window.removeEventListener("storage", sync);
    };
  }, []);
  async function login(email, password) {
    const result = await api("/auth/login", "POST", { email, password });
    localStorage.setItem("token", result.token);
    localStorage.setItem("user", JSON.stringify(result.user));
    setUser(result.user);
    return result.user;
  }
  return (
    <AuthContext.Provider
      value={{ user, login, logout, isAdmin: user?.role === "admin", isAuthenticated: !!user }}
    >
      {children}
    </AuthContext.Provider>
  );
}
