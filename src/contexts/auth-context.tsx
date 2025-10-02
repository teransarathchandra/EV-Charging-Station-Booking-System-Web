"use client";
import { createContext, useContext } from "react";

import { useUser } from "@/hooks/use-auth";
import type { AuthState } from "@/types/auth";

type AuthContextType = AuthState;

const AuthContext = createContext<AuthContextType | null>(null);
interface AuthProviderProps {
  children: React.ReactNode;
}
export function AuthProvider({ children }: AuthProviderProps) {
  const { data: user, isLoading } = useUser();

  const contextValue: AuthContextType = {
    user: user || null,
    isAuthenticated: !!user,
    isLoading,
  };

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
}
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
