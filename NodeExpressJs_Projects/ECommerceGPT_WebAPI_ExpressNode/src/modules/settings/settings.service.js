/** Configuration management: typed application settings in the DB, cached in Redis, read by other services (cart expiry, COD limit, return window ...). */
import { cached, invalidate } from "../../utils/cache.js";
import { NotFoundError, BusinessRuleError } from "../../errors/AppError.js";

export const DEFAULT_SETTINGS = [
  ["store_name", "ECommerceGPT", "string", "Store display name", true],
  [
    "store_state",
    "Karnataka",
    "string",
    "Home state of the store (GST: intra vs inter-state)",
    true,
  ],
  ["currency", "INR", "string", "Currency", true],
  [
    "cart_expiry_minutes",
    "10080",
    "number",
    "Minutes of inactivity before a cart expires (default 7 days)",
    false,
  ],
  [
    "guest_cart_expiry_minutes",
    "2880",
    "number",
    "Guest cart expiry (default 2 days)",
    false,
  ],
  [
    "reservation_ttl_minutes",
    "15",
    "number",
    "How long reserved stock is held while payment is pending",
    false,
  ],
  [
    "low_stock_threshold",
    "5",
    "number",
    "Default reorder level for low-stock alerts",
    false,
  ],
  [
    "free_shipping_threshold",
    "999",
    "number",
    "Order value above which shipping is free",
    true,
  ],
  [
    "cod_max_amount",
    "50000",
    "number",
    "Maximum order value for cash on delivery",
    true,
  ],
  [
    "return_window_days",
    "7",
    "number",
    "Days after delivery during which a return can be requested",
    true,
  ],
  ["max_cart_items", "50", "number", "Maximum distinct lines per cart", false],
  [
    "review_auto_approve",
    "false",
    "boolean",
    "Publish reviews without moderation",
    false,
  ],
  [
    "order_auto_confirm_cod",
    "true",
    "boolean",
    "Confirm COD orders immediately",
    false,
  ],
];
const coerce = (v, t) =>
  t === "number"
    ? Number(v)
    : t === "boolean"
      ? v === "true"
      : t === "json"
        ? JSON.parse(v)
        : v;

export class SettingsService {
  constructor({ models }) {
    this.m = models.admin.ApplicationSetting;
  }
  async all() {
    return cached("settings", "all", 300, async () =>
      (await this.m.findAll({ order: [["key", "ASC"]] })).map((s) =>
        s.toJSON(),
      ),
    );
  }
  async get(key, fallback) {
    const row = (await this.all()).find((s) => s.key === key);
    return row ? coerce(row.value, row.type) : fallback;
  }
  async publicSettings() {
    return Object.fromEntries(
      (await this.all())
        .filter((s) => s.isPublic)
        .map((s) => [s.key, coerce(s.value, s.type)]),
    );
  }
  async list() {
    return (await this.all()).map((s) => ({
      ...s,
      value: coerce(s.value, s.type),
    }));
  }
  async set(key, value, actor) {
    const row = await this.m.findOne({ where: { key } });
    if (!row) throw new NotFoundError(`Unknown setting ${key}`);
    const asText =
      typeof value === "object" ? JSON.stringify(value) : String(value);
    if (row.type === "number" && Number.isNaN(Number(asText)))
      throw new BusinessRuleError(`${key} must be a number`);
    if (row.type === "boolean" && !["true", "false"].includes(asText))
      throw new BusinessRuleError(`${key} must be true or false`);
    await row.update({ value: asText, updatedBy: actor?.id });
    await invalidate("settings");
    return { key, value: coerce(asText, row.type) };
  }
  async seedDefaults() {
    for (const [key, value, type, description, isPublic] of DEFAULT_SETTINGS)
      await this.m.findOrCreate({
        where: { key },
        defaults: { value, type, description, isPublic },
      });
    await invalidate("settings");
  }
}
