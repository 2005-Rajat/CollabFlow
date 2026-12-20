import { createContext, useContext, useEffect, useMemo, useState } from "react";
import * as authClient from "../services/httpClient";
import { users as demoUsers } from "../data/users";

const AuthContext = createContext(null);
export const DEMO_STORAGE_KEY = "collabflow-demo-user";

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const stored = localStorage.getItem(DEMO_STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    let active = true;
    try {
      const stored = localStorage.getItem(DEMO_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && parsed.role) {
          if (active) {
            setCurrentUser(parsed);
            setAuthReady(true);
          }
          return () => { active = false; };
        }
      }
    } catch {
      // ignore
    }

    authClient.refreshSession()
      .then((user) => { if (active) setCurrentUser(user); })
      .catch(() => { if (active) setCurrentUser(null); })
      .finally(() => { if (active) setAuthReady(true); });

    return () => { active = false; };
  }, []);

  const loginAsDemo = (roleOrEmail = "brand") => {
    const needle = String(roleOrEmail).toLowerCase().trim();
    const target = demoUsers.find(
      (u) =>
        u.role.toLowerCase() === needle ||
        u.email.toLowerCase() === needle ||
        (needle.includes("creator") && u.role === "influencer")
    ) || demoUsers[0];

    try {
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(target));
    } catch {
      // storage unavailable
    }
    setCurrentUser(target);
    return target;
  };

  const switchDemoRole = (role) => {
    return loginAsDemo(role);
  };

  const login = async (email, password) => {
    const trimmed = (email || "").trim().toLowerCase();
    const demoMatch = demoUsers.find(
      (u) =>
        u.email.toLowerCase() === trimmed ||
        (trimmed === "brand" && u.role === "brand") ||
        ((trimmed === "influencer" || trimmed === "creator") && u.role === "influencer") ||
        (trimmed === "admin" && u.role === "admin")
    );

    if (demoMatch) {
      return loginAsDemo(demoMatch.role);
    }

    try {
      const user = await authClient.login(email, password);
      try {
        localStorage.removeItem(DEMO_STORAGE_KEY);
      } catch {
        // ignore
      }
      setCurrentUser(user);
      return user;
    } catch (err) {
      // If backend fails/offline and user attempted demo-like email
      if (
        trimmed.includes("demo") ||
        trimmed.includes("brand") ||
        trimmed.includes("creator") ||
        trimmed.includes("influencer") ||
        trimmed.includes("admin")
      ) {
        const fallbackRole = (trimmed.includes("creator") || trimmed.includes("influencer"))
          ? "influencer"
          : trimmed.includes("admin")
            ? "admin"
            : "brand";
        return loginAsDemo(fallbackRole);
      }
      throw err;
    }
  };

  const logout = async () => {
    try {
      localStorage.removeItem(DEMO_STORAGE_KEY);
    } catch {
      // ignore
    }
    try {
      await authClient.logout();
    } catch {
      // ignore
    } finally {
      setCurrentUser(null);
    }
  };

  const value = useMemo(() => ({
    currentUser,
    authReady,
    demoUsers,
    isDemoUser: Boolean(currentUser?.isSampleProfile || currentUser?.email?.includes("@demo.com")),
    login,
    loginAsDemo,
    switchDemoRole,
    register: (role, payload) => authClient.authApi.register(role, payload),
    forgotPassword: (email) => authClient.authApi.forgotPassword(email),
    resetPassword: (token, password) => authClient.authApi.resetPassword(token, password),
    verifyEmail: (token) => authClient.authApi.verifyEmail(token),
    logout,
  }), [currentUser, authReady]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() { return useContext(AuthContext); }
