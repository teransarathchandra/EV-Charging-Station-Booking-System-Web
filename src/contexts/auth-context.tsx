"use client";
import { createContext, useContext } from "react";

import { useSession } from "@/hooks/use-auth";
import type { AuthState } from "@/types/auth";

// Simplified context type - just auth state, no methods
type AuthContextType = AuthState;

const AuthContext = createContext<AuthContextType | null>(null);
interface AuthProviderProps {
  children: React.ReactNode;
}
export function AuthProvider({ children }: AuthProviderProps) {
  // Use React Query session for current user state
  const { data: user, isLoading } = useSession();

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
