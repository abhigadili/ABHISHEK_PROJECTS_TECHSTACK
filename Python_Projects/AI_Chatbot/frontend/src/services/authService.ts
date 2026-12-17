import type { LoginPayload, RegisterPayload, TokenResponse, User } from "../types/auth";
import { api } from "./api";

export const authService = {
  register: (payload: RegisterPayload) => api.post<TokenResponse>("/auth/register", payload).then((r) => r.data),
  login: (payload: LoginPayload) => api.post<TokenResponse>("/auth/login", payload).then((r) => r.data),
  me: () => api.get<User>("/auth/me").then((r) => r.data),
  logout: () => api.post("/auth/logout").then(() => undefined),
};
