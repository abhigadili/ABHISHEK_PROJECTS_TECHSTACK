/** Reports: sales / orders / inventory / customers as JSON, CSV or XLSX (ExcelJS STREAMING writer straight into the HTTP response — constant memory for big exports). */
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { QueryTypes } from "sequelize";
import ExcelJS from "exceljs";
import { BadRequestError } from "../../errors/AppError.js";

const csvCell = (v) => {
  const s = v == null ? "" : v instanceof Date ? v.toISOString() : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
export const REPORT_KINDS = [
  "sales",
  "orders",
  "inventory",
  "customers",
  "products",
];
export class ReportService {
  constructor({ analyticsService, orderService, inventoryService, models }) {
    this.analytics = analyticsService;
    this.orders = orderService;
    this.inventory = inventoryService;
    this.m = models;
    this.dir = path.resolve("uploads/reports");
  }
  /** An async generator yielding rows keeps every export streaming. */
  async #source(kind, q) {
    switch (kind) {
      case "sales": {
        const s = await this.analytics.sales({ ...q, days: 90 });
        return {
          columns: [
            "period",
            "orders",
            "items",
            "gross",
            "discount",
            "tax",
            "shipping",
            "refunds",
            "netRevenue",
          ],
          rows: (async function* () {
            yield* s.series;
          })(),
        };
      }
      case "orders": {
        const sq = this.orders.sq;
        return {
          columns: [
            "order_number",
            "status",
            "user_id",
            "seller_id",
            "subtotal",
            "discount",
            "tax_total",
            "shipping_fee",
            "total",
            "placed_at",
          ],
          rows: (async function* () {
            let last = 0;
            for (;;) {
              const rows = await sq.query(
                "SELECT order_number, status, user_id, seller_id, subtotal, discount, tax_total, shipping_fee, total, placed_at, id FROM orders WHERE id > :last ORDER BY id LIMIT 500",
                { replacements: { last }, type: QueryTypes.SELECT },
              );
              if (!rows.length) return;
              for (const r of rows) yield r;
              last = rows.at(-1).id;
            }
          })(),
        };
      }
      case "inventory": {
        const r = await this.inventory.listStocks({ pageSize: 5000 });
        return {
          columns: [
            "stockId",
            "productName",
            "variantId",
            "warehouse",
            "onHand",
            "reserved",
            "available",
            "reorderLevel",
          ],
          rows: (async function* () {
            for (const i of r.items)
              yield { ...i, warehouse: i.warehouse.code };
          })(),
        };
      }
      case "customers": {
        const c = await this.analytics.customers();
        return {
          columns: ["userId", "email", "orders", "totalSpent", "lastOrderAt"],
          rows: (async function* () {
            yield* c.topCustomers;
          })(),
        };
      }
      case "products": {
        const p = await this.analytics.productStats();
        return {
          columns: [
            "productId",
            "name",
            "unitsSold",
            "revenue",
            "views",
            "purchases",
            "conversionPct",
          ],
          rows: (async function* () {
            yield* p.topByRevenue;
          })(),
        };
      }
      default:
        throw new BadRequestError("Unknown report");
    }
  }
  async #xlsx(kind, src, out) {
    const wb = new ExcelJS.stream.xlsx.WorkbookWriter({
      stream: out,
      useStyles: true,
    });
    const ws = wb.addWorksheet(kind);
    ws.columns = src.columns.map((c) => ({
      header: c,
      key: c,
      width: Math.max(14, c.length + 4),
    }));
    ws.getRow(1).font = { bold: true };
    ws.getRow(1).commit();
    for await (const r of src.rows) ws.addRow(r).commit();
    ws.commit();
    await wb.commit();
  }
  async #csv(src, out) {
    out.write(src.columns.join(",") + "\n");
    for await (const r of src.rows)
      out.write(src.columns.map((c) => csvCell(r[c])).join(",") + "\n");
    out.end();
  }
  /** Chooses the representation from ?format= or the Accept header (content negotiation). */
  async send(kind, q, req, res) {
    const src = await this.#source(kind, q);
    const accepted =
      q.format ??
      req.accepts([
        "json",
        "text/csv",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      ]) ??
      "json";
    const fmt = /xlsx|spreadsheet/.test(accepted)
      ? "xlsx"
      : /csv/.test(accepted)
        ? "csv"
        : "json";
    if (fmt === "xlsx") {
      res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      );
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${kind}-report.xlsx"`,
      );
      return this.#xlsx(kind, src, res);
    }
    if (fmt === "csv") {
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${kind}-report.csv"`,
      );
      return this.#csv(src, res);
    }
    const rows = [];
    for await (const r of src.rows) rows.push(r);
    return res.ok({ kind, columns: src.columns, rows });
  }
  /** Queue worker body (RabbitMQ gpt.report): writes the XLSX to disk. */
  async generateToFile(job) {
    await fsp.mkdir(this.dir, { recursive: true });
    const file = path.join(this.dir, `${job.kind}-${Date.now()}.xlsx`);
    const out = fs.createWriteStream(file);
    await this.#xlsx(
      job.kind,
      await this.#source(job.kind, job.query ?? {}),
      out,
    );
    await new Promise((r) => out.on("close", r));
    return path.relative(process.cwd(), file);
  }
  async files() {
    await fsp.mkdir(this.dir, { recursive: true });
    const names = (await fsp.readdir(this.dir)).filter((f) =>
      f.endsWith(".xlsx"),
    );
    return Promise.all(
      names.map(async (n) => {
        const st = await fsp.stat(path.join(this.dir, n));
        return {
          name: n,
          size: st.size,
          createdAt: st.birthtime,
          url: `/static/uploads/reports/${n}`,
        };
      }),
    );
  }
}
