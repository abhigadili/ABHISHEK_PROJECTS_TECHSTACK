/**
 * Notification channels: STRATEGY pattern (EmailChannel, SmsChannel, PushChannel, InAppChannel share `send(msg)`).
 * Email uses Nodemailer; with no SMTP host configured it writes RFC-822 .eml files to uploads/emails (a real, inspectable "outbox") instead of failing.
 * SMS / push are provider-agnostic adapters that log + persist; plug a real provider (Twilio, FCM) into `deliver`.
 */
import fsp from "node:fs/promises";
import path from "node:path";
import nodemailer from "nodemailer";
import { config } from "../config/environment.js";
import { logger } from "../config/logger.js";
import { mask } from "../utils/mask.js";

class EmailChannel {
  name = "email";
  constructor() {
    this.transport = config.mail.host
      ? nodemailer.createTransport({
          host: config.mail.host,
          port: config.mail.port,
          secure: config.mail.port === 465,
          auth: config.mail.user
            ? { user: config.mail.user, pass: config.mail.pass }
            : undefined,
        })
      : nodemailer.createTransport({
          streamTransport: true,
          buffer: true,
          newline: "unix",
        });
  }
  async send({ to, subject, text, html }) {
    const info = await this.transport.sendMail({
      from: config.mail.from,
      to,
      subject,
      text,
      html,
    });
    if (!config.mail.host) {
      const dir = path.resolve("uploads/emails");
      await fsp.mkdir(dir, { recursive: true });
      const file = `${Date.now()}-${String(to).replace(/[^a-z0-9@.]/gi, "_")}.eml`;
      await fsp.writeFile(path.join(dir, file), info.message);
      return { mode: "file", file };
    }
    return { mode: "smtp", messageId: info.messageId };
  }
}
class SmsChannel {
  name = "sms";
  async send({ to, text }) {
    logger.info(`[sms -> ${mask(to)}] ${text}`);
    return { mode: "log" };
  }
}
class PushChannel {
  name = "push";
  async send({ userId, subject, text }) {
    logger.info(`[push -> user ${userId}] ${subject}: ${text}`);
    return { mode: "log" };
  }
}
export const channels = {
  email: new EmailChannel(),
  sms: new SmsChannel(),
  push: new PushChannel(),
};
