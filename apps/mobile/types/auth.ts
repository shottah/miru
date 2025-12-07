// Re-export shared types
export type { User, AuthProvider, AuthResponse, TokenExchangeRequest } from "@miru/shared";

// Mobile-specific types

/**
 * Auth state used in context
 */
export interface AuthState {
  user: import("@miru/shared").User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

/**
 * Error returned from auth operations
 */
export interface AuthError {
  code: string;
  message: string;
}
