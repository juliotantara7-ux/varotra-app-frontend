// src/features/auth/useAuth.ts
import { useSelector } from "react-redux";
import type { RootState } from "../../store";


export const useAuth = () => {
  const { token, role, username, expiresAt } = useSelector(
    (state: RootState) => state.auth
  );

  const isAuthenticated = (): boolean => {
    if (!token || !expiresAt) return false;
    return Date.now() < expiresAt;
  };

  return {
    token,
    role,
    username,
    isAuthenticated,
  };
};