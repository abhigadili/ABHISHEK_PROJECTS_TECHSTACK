/**
 * Notifications: in-app inbox (DB) + email / SMS / push through RabbitMQ workers when the broker is up, directly otherwise.
 * `notify()` renders the template, stores the in-app copy immediately and enqueues the rest.
 */
import { BaseRepository } from "../../repositories/BaseRepository.js";
import { render } from "./templates.js";
import { channels } from "../../integrations/notify.js";
import { NotFoundError } from "../../errors/AppError.js";
import { logger } from "../../config/logger.js";

export class NotificationService {
  constructor({ models, queueProducer, userRepo, socketGateway }) {
    this.m = models.user;
    this.queue = queueProducer;
    this.userRepo = userRepo;
    this.socket = socketGateway;
    this.repo = new BaseRepository(this.m.Notification);
  }
  async notify({ template, userId, data, channels: only }) {
    const msg = render(template, data);
    const want = only ?? msg.channels;
    const user = await this.m.User.findByPk(userId, {
      attributes: ["id", "email", "phone", "firstName"],
    });
    if (!user) return null;
    if (want.includes("in_app")) {
      const n = await this.m.Notification.create({
        userId,
        channel: "in_app",
        type: template,
        title: msg.title,
        body: msg.body,
        data: data ?? {},
        status: "sent",
      });
      this.socket?.toUser(userId, "notification", {
        id: n.id,
        title: n.title,
        body: n.body,
        type: template,
      });
    }
    for (const ch of want.filter((c) => c !== "in_app")) {
      const job = {
        channel: ch,
        template,
        userId,
        to: ch === "email" ? user.email : user.phone,
        subject: msg.title,
        text: msg.body,
      };
      if (ch !== "push" && !job.to) continue;
      try {
        await this.queue.publish(ch, job);
      } catch (e) {
        logger.error(`could not enqueue ${ch}: ${e.message}`);
      }
    }
    return { template, channels: want };
  }
  /** Worker side: actually deliver and keep a delivery record. */
  async deliver(job) {
    const ch = channels[job.channel];
    if (!ch) throw new Error(`Unknown channel ${job.channel}`);
    const res = await ch.send(job);
    await this.m.Notification.create({
      userId: job.userId,
      channel: job.channel,
      type: job.template,
      title: job.subject,
      body: job.text,
      data: { result: res },
      status: "sent",
    });
    return res;
  }
  async inbox(userId, { page = 1, pageSize = 20, unread }) {
    const where = { userId, channel: "in_app" };
    if (unread) where.readAt = null;
    const r = await this.repo.paginate({
      where,
      order: [["id", "DESC"]],
      page,
      pageSize,
    });
    const unreadCount = await this.m.Notification.count({
      where: { userId, channel: "in_app", readAt: null },
    });
    return {
      items: r.items.map((n) => ({
        id: n.id,
        type: n.type,
        title: n.title,
        body: n.body,
        data: n.data,
        read: !!n.readAt,
        createdAt: n.createdAt,
      })),
      meta: { ...r.meta, unread: unreadCount },
    };
  }
  async markRead(userId, id) {
    const n = await this.m.Notification.findOne({ where: { id, userId } });
    if (!n) throw new NotFoundError("Notification not found");
    await n.update({ readAt: new Date(), status: "read" });
    return { id };
  }
  async markAllRead(userId) {
    const [c] = await this.m.Notification.update(
      { readAt: new Date(), status: "read" },
      { where: { userId, channel: "in_app", readAt: null } },
    );
    return { updated: c };
  }
  async broadcastToRole(role, input) {
    const users = await this.userRepo.idsByRole(role);
    for (const id of users) await this.notify({ ...input, userId: id });
    return { sent: users.length };
  }
  async deliveries({ page = 1, pageSize = 30, channel }) {
    const where = channel ? { channel } : { channel: ["email", "sms", "push"] };
    const r = await this.repo.paginate({
      where,
      order: [["id", "DESC"]],
      page,
      pageSize,
    });
    return { items: r.items.map((n) => n.toJSON()), meta: r.meta };
  }
}
