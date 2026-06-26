import { createContext, useContext, useState, useEffect } from "react";
import axiosInstance from "../api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const updateUser = (updatedUser) => {
    setUser((prevUser) => {
      if (!prevUser) return updatedUser;
      return { ...prevUser, ...updatedUser };
    });
  };

  const refreshUser = async () => {
    try {
      const res = await axiosInstance.get("/auth/me");
      const currentUser = res.data.user;
      setUser(currentUser);
      return currentUser;
    } catch {
      setUser(null);
      return null;
    }
  };

  // On mount, check if the backend cookie session is still valid
  useEffect(() => {
    refreshUser().finally(() => setLoading(false));
  }, []);

  // Backend login uses `username` (not email)
  const login = async (username, password) => {
    const res = await axiosInstance.post("/auth/login", { username, password });
    setUser(res.data.user);
    return res.data;
  };

  // Backend signup requires username, fullname, email, password
  const signup = async (username, fullname, email, password) => {
    const res = await axiosInstance.post("/auth/signup", {
      username,
      fullname,
      email,
      password,
    });
    await refreshUser();
    return res.data;
  };

  const logout = async () => {
    await axiosInstance.post("/auth/logout").catch(() => {});
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, updateUser, refreshUser, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
