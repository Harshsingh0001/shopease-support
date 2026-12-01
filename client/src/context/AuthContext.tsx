import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import { api } from "../services/api";
import { updateSocketAuth } from "../services/socket";
import type { User, UserRole, UserLanguage } from "../types";

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (
    name: string,
    email: string,
    password: string,
    role?: UserRole,
    preferredLanguage?: UserLanguage
  ) => Promise<User>;
  logout: () => void;
  switchRole: (targetRole: UserRole) => Promise<User>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem("shopease_user");
      if (!saved || saved === "undefined" || saved === "null") return null;
      return JSON.parse(saved);
    } catch {
      localStorage.removeItem("shopease_user");
      return null;
    }
  });
  const [token, setToken] = useState<string | null>(() => {
    const saved = localStorage.getItem("shopease_token");
    if (!saved || saved === "undefined" || saved === "null") return null;
    return saved;
  });
  // Fast FCP: Only block render if a token exists but no cached user is available to display
  const [isLoading, setIsLoading] = useState<boolean>(() => {
    try {
      const savedToken = localStorage.getItem("shopease_token");
      const savedUser = localStorage.getItem("shopease_user");
      const hasValidToken = Boolean(savedToken && savedToken !== "undefined" && savedToken !== "null");
      const hasValidUser = Boolean(savedUser && savedUser !== "undefined" && savedUser !== "null");
      return hasValidToken && !hasValidUser;
    } catch {
      return false;
    }
  });

  // Validate token and hydrate user on load
  useEffect(() => {
    let isMounted = true;

    const initAuth = async () => {
      const storedToken = localStorage.getItem("shopease_token");
      if (!storedToken || storedToken === "undefined" || storedToken === "null") {
        if (isMounted) {
          setToken(null);
          setUser(null);
          setIsLoading(false);
        }
        return;
      }

      try {
        const response = await api.auth.getMe();
        if (response?.user && isMounted) {
          setUser(response.user);
          localStorage.setItem("shopease_user", JSON.stringify(response.user));
        }
      } catch (err: unknown) {
        // Only clear credentials if the server explicitly rejected the token with 401 Unauthorized
        const isExplicit401 =
          (err && typeof err === "object" && "statusCode" in err && (err as { statusCode: number }).statusCode === 401) ||
          (err && typeof err === "object" && "status" in err && (err as { status: number }).status === 401) ||
          (err instanceof Error && (err.message.includes("401") || err.message.toLowerCase().includes("jwt expired")));

        if (isExplicit401 && isMounted) {
          console.warn("Session expired on server (401). Clearing credentials.");
          localStorage.removeItem("shopease_token");
          localStorage.removeItem("shopease_user");
          setToken(null);
          setUser(null);
        } else {
          // Network interruption, rapid refresh abort, 503 maintenance, or rate limiter:
          // Keep the existing user session intact!
          const cachedUser = localStorage.getItem("shopease_user");
          if (cachedUser && cachedUser !== "undefined" && cachedUser !== "null" && isMounted) {
            try {
              setUser(JSON.parse(cachedUser));
            } catch {}
          }
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    initAuth();

    return () => {
      isMounted = false;
    };
  }, []);

  const login = async (email: string, password: string): Promise<User> => {
    const res = await api.auth.login({ email, password });
    if (res?.token) {
      localStorage.setItem("shopease_token", res.token);
      setToken(res.token);
      updateSocketAuth(res.token);
    }
    if (res?.user) {
      localStorage.setItem("shopease_user", JSON.stringify(res.user));
      setUser(res.user);
    }
    return res.user;
  };

  const register = async (
    name: string,
    email: string,
    password: string,
    role?: UserRole,
    preferredLanguage?: UserLanguage
  ): Promise<User> => {
    await api.auth.register({ name, email, password, role, preferredLanguage });
    // Automatically log in after registration
    return await login(email, password);
  };

  const logout = () => {
    localStorage.removeItem("shopease_token");
    localStorage.removeItem("shopease_user");
    localStorage.removeItem("shopease_dev_bypass");
    // shopease_cart is intentionally preserved across logout so guest items are not wiped out
    document.cookie = "crm_dev_bypass=; path=/; max-age=0";
    document.cookie = "shopease_dev_bypass=; path=/; max-age=0";
    updateSocketAuth(null);
    setToken(null);
    setUser(null);
    if (typeof window !== "undefined") {
      const isTest =
        window.location.pathname.startsWith("/test") ||
        window.location.pathname.toLowerCase().includes("/test");
      const target = isTest ? "/ShopEase/test/login" : "/ShopEase/login";
      window.history.pushState({}, document.title, target);
      window.dispatchEvent(new PopStateEvent("popstate"));
    }
  };

  const switchRole = async (targetRole: UserRole): Promise<User> => {
    const roleEmails: Record<string, string> = {
      customer: "customer@shopease.local",
      agent: "agent@shopease.local",
      supervisor: "supervisor@shopease.local",
      admin: "admin@shopease.local",
    };
    const email = roleEmails[targetRole] || "customer@shopease.local";
    const loggedUser = await login(email, "Password123!");
    if (typeof window !== "undefined") {
      const isTest =
        window.location.pathname.startsWith("/test") ||
        window.location.pathname.toLowerCase().includes("/test");
      const target = targetRole === "customer"
        ? (isTest ? "/ShopEase/test/customer" : "/ShopEase/customer")
        : (isTest ? "/ShopEase/test/admin" : "/ShopEase/admin");
      window.history.pushState({}, document.title, target);
      window.dispatchEvent(new PopStateEvent("popstate"));
    }
    return loggedUser;
  };

  return (
    <AuthContext.Provider
      value={{ user, token, isLoading, login, register, logout, switchRole }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
