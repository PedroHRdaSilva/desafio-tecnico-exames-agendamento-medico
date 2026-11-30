"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { createContext, useContext } from "react";

import { useLogout } from "@/api/generated/auth/auth";
import type { User } from "@/types/user";

type AuthContextValue = {
  user: User;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

type AuthProviderProps = {
  user: User;
  children: React.ReactNode;
};

export function AuthProvider({ user, children }: AuthProviderProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { mutate } = useLogout();

  function logout() {
    mutate(undefined, {
      // Dando certo ou não, sai da área logada
      onSettled: () => {
        // Apaga o cache para o próximo usuário não ver dados deste
        queryClient.clear();
        router.replace("/signin");
        router.refresh();
      },
    });
  }

  return (
    <AuthContext.Provider value={{ user, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth precisa ser usado dentro de AuthProvider");
  }
  return context;
}
