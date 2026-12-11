import { BaseController } from "../../core/BaseController.js";
import { config } from "../../config/environment.js";
import { issueCsrfCookie } from "../../middleware/csrf.js";
import { container } from "../../core/Container.js";

const meta = (req) => ({ ip: req.ip, userAgent: req.headers["user-agent"] });
const refreshCookie = (res, token) =>
  res.cookie(config.cookies.refreshName, token, {
    httpOnly: true,
    secure: config.cookies.secure,
    sameSite: config.cookies.sameSite,
    path: "/api/v1/auth",
    maxAge: config.jwt.refreshTtlDays * 86400000,
  });
const clearCookies = (res) => {
  res.clearCookie(config.cookies.refreshName, { path: "/api/v1/auth" });
  res.clearCookie(config.cookies.csrfName, { path: "/" });
};

export class AuthController extends BaseController {
  constructor() {
    super("authService");
  }
  register = async (req, res) =>
    res.created(await this.service.register(req.body), "/api/v1/auth/me");
  login = async (req, res) => {
    const out = await this.service.login(req.body, meta(req));
    refreshCookie(res, out.refreshToken);
    const csrfToken = issueCsrfCookie(res);
    const guest = req.headers["x-cart-token"];
    if (guest)
      await container
        .resolve("cartService")
        .mergeGuestCart(out.user.id, String(guest))
        .catch(() => {}); // guest cart follows the user after login
    res.ok({ ...out, csrfToken });
  };
  refresh = async (req, res) => {
    const out = await this.service.refresh(
      req.body.refreshToken ?? req.cookies?.[config.cookies.refreshName],
      meta(req),
    );
    refreshCookie(res, out.refreshToken);
    res.ok({ ...out, csrfToken: issueCsrfCookie(res) });
  };
  logout = async (req, res) => {
    await this.service.logout(
      req.body?.refreshToken ?? req.cookies?.[config.cookies.refreshName],
      req.user,
    );
    clearCookies(res);
    res.noContent();
  };
  logoutAll = async (req, res) => {
    await this.service.logoutAll(req.user);
    clearCookies(res);
    res.noContent();
  };
  me = async (req, res) => res.ok(await this.service.me(req.user.id));
  sessions = async (req, res) =>
    res.ok(await this.service.activeSessions(req.user.id));
  changePassword = async (req, res) => {
    await this.service.changePassword(req.user.id, req.body, req.user);
    clearCookies(res);
    res.noContent();
  };
  forgot = async (req, res) =>
    res.ok({
      message: "If the e-mail exists, a reset link has been sent",
      ...(await this.service.forgotPassword(req.body.email)),
    });
  reset = async (req, res) => {
    await this.service.resetPassword(req.body);
    res.noContent();
  };
  verify = async (req, res) => {
    await this.service.verifyEmail(req.body.token);
    res.noContent();
  };
}
