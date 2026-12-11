import { defineRoutes } from "../../core/routing.js";
import { AuthController } from "./auth.controller.js";
import * as v from "./auth.validator.js";
import { requireCsrfWhenCookie } from "../../middleware/csrf.js";
import { authLimiter } from "../../middleware/rateLimit.js";

export function authRoutes() {
  const c = new AuthController();
  const limit = authLimiter();
  return defineRoutes({
    tag: "Auth",
    prefix: "/auth",
    routes: [
      {
        method: "post",
        path: "/register",
        auth: "public",
        middleware: [limit],
        body: v.registerBody,
        status: 201,
        summary: "Register a customer account",
        handler: c.register,
      },
      {
        method: "post",
        path: "/login",
        auth: "public",
        middleware: [limit],
        body: v.loginBody,
        headers: ["X-Cart-Token"],
        summary:
          "Login: access token + refresh token (also set as HttpOnly cookie). A guest cart (X-Cart-Token) is merged.",
        handler: c.login,
      },
      {
        method: "post",
        path: "/refresh",
        auth: "public",
        middleware: [limit, requireCsrfWhenCookie],
        body: v.refreshBody,
        summary:
          "Rotate the refresh token (body or HttpOnly cookie + X-CSRF-Token)",
        handler: c.refresh,
      },
      {
        method: "post",
        path: "/logout",
        auth: "optional",
        middleware: [requireCsrfWhenCookie],
        body: v.refreshBody,
        status: 204,
        summary: "Revoke the session and the presented access token",
        handler: c.logout,
      },
      {
        method: "post",
        path: "/logout-all",
        status: 204,
        summary: "Sign out everywhere",
        handler: c.logoutAll,
      },
      {
        method: "get",
        path: "/me",
        summary: "Current user with roles",
        handler: c.me,
      },
      {
        method: "get",
        path: "/sessions",
        summary: "My active sessions",
        handler: c.sessions,
      },
      {
        method: "post",
        path: "/change-password",
        body: v.changePasswordBody,
        status: 204,
        summary: "Change password (revokes all sessions)",
        handler: c.changePassword,
      },
      {
        method: "post",
        path: "/forgot-password",
        auth: "public",
        middleware: [limit],
        body: v.forgotBody,
        summary:
          "Start password reset (never reveals whether the e-mail exists)",
        handler: c.forgot,
      },
      {
        method: "post",
        path: "/reset-password",
        auth: "public",
        middleware: [limit],
        body: v.resetBody,
        status: 204,
        summary: "Finish password reset",
        handler: c.reset,
      },
      {
        method: "post",
        path: "/verify-email",
        auth: "public",
        body: v.verifyBody,
        status: 204,
        summary: "Confirm e-mail address",
        handler: c.verify,
      },
    ],
  });
}
