import { createContext, useState, useEffect, type ReactNode } from "react";
import { api } from "../api/api";
import type { LoginResponse } from "../types";

interface AuthContextProps {
  token: string | null;
  login: (email: string, senha: string) => Promise<string | null>;
  logout: () => void;
  loading: boolean;
}

export const AuthContext = createContext<AuthContextProps>(
  {} as AuthContextProps
);


export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("token")
  );
  const [loading, setLoading] = useState(false);

  const login = async (
    email: string,
    senha: string
  ): Promise<string | null> => {
    setLoading(true);
    
    try {
      const res = await api.put<LoginResponse>("/Auth/login", { email, senha });
      if (res.data.sucesso) {
        const jwt = res.data.dados.token;
        localStorage.setItem("token", jwt);
        setToken(jwt);
        api.defaults.headers.common["Authorization"] = `Bearer ${jwt}`;
        return jwt;
      }

      return null;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
  };

  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    if (savedToken) setToken(savedToken);
  }, []);

  return (
    <AuthContext.Provider value={{ token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
