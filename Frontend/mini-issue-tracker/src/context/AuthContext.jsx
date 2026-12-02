import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  getMyProfile,
  loginUser,
  logoutUser,
} from "../api/auth.api";

import {
  getAccessToken,
  refreshAccessToken,
  setAccessToken,
} from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const restorePromiseRef = useRef(null);

  const loadUser = async () => {
    const response = await getMyProfile();
    const userData = response.data?.data?.user ?? response.data?.data;

    setUser(userData);
    return userData;
  };

  useEffect(() => {
    let active = true;

    // Deduplicate initial refresh across React.StrictMode double mount so the
    // backend refresh-token rotation does not trigger token-reuse revocation.
    if (!restorePromiseRef.current) {
      restorePromiseRef.current = (async () => {
        await refreshAccessToken();
        const response = await getMyProfile();
        return response.data?.data?.user ?? response.data?.data ?? null;
      })();
    }

    restorePromiseRef.current
      .then((userData) => {
        if (active) {
          setUser(userData);
        }
      })
      .catch(() => {
        if (active) {
          setAccessToken(null);
          setUser(null);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    const handleExpired = () => {
      setAccessToken(null);
      setUser(null);
    };

    window.addEventListener("auth:expired", handleExpired);

    return () => {
      active = false;
      window.removeEventListener("auth:expired", handleExpired);
    };
  }, []);

  const login = async (credentials) => {
    const response = await loginUser(credentials);
    const data = response.data?.data;

    if (!data?.accessToken) {
      throw new Error("Login response did not contain an access token");
    }

    setAccessToken(data.accessToken);

    if (data.user) {
      setUser(data.user);
    } else {
      await loadUser();
    }
  };

  const logout = async () => {
    try {
      await logoutUser();
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        updateUser,
        isAuthenticated: Boolean(user && getAccessToken()),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};