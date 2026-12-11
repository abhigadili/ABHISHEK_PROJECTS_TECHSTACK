/** Invoices: GST tax invoice generated as a PDF with PDFKit and streamed (no temp buffer); cached on disk under uploads/invoices; generated on demand and by the queue worker. */
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import PDFDocument from "pdfkit";
import { NotFoundError } from "../../errors/AppError.js";
import { OrderService } from "../orders/orders.service.js";
import { round2 } from "../../utils/money.js";
import { businessNumber } from "../../utils/crypto.js";

export class InvoiceService {
  constructor({ models, orderService, settingsService, userService }) {
    this.m = models.order;
    this.orders = orderService;
    this.settings = settingsService;
    this.users = userService;
    this.dir = path.resolve("uploads/invoices");
  }
  async #data(order) {
    const o = await this.m.Order.findByPk(order.id, {
      include: [
        { model: this.m.OrderItem, as: "items" },
        { model: this.m.OrderGroup, as: "group" },
        { model: this.m.Invoice, as: "invoice" },
      ],
    });
    let inv = o.invoice;
    if (!inv)
      inv = await this.m.Invoice.create({
        orderId: o.id,
        invoiceNumber: businessNumber("INV"),
        issuedAt: new Date(),
        total: o.total,
        taxTotal: o.taxTotal,
      });
    const store = await this.settings.get("store_name", "ECommerce GPT");
    const home = await this.settings.get("store_state", "Karnataka");
    return {
      invoice: inv,
      o,
      store,
      home,
      data: {
        invoiceNumber: inv.invoiceNumber,
        issuedAt: inv.issuedAt,
        orderNumber: o.orderNumber,
        seller: store,
        billTo: o.group.shippingAddress,
        items: o.items.map((i) => ({
          sku: i.sku,
          name: i.name,
          quantity: i.quantity,
          unitPrice: Number(i.unitPrice),
          taxRate: Number(i.taxRate),
          taxAmount: Number(i.taxAmount),
          lineTotal: Number(i.lineTotal),
        })),
        subtotal: Number(o.subtotal),
        discount: Number(o.discount),
        tax: {
          cgst: Number(o.taxCgst),
          sgst: Number(o.taxSgst),
          igst: Number(o.taxIgst),
          total: Number(o.taxTotal),
        },
        shippingFee: Number(o.shippingFee),
        total: Number(o.total),
      },
    };
  }
  async forOrder(orderId, user) {
    await this.orders.assertAccess(orderId, user);
    const o = await this.m.Order.findByPk(orderId);
    const info = await this.#data(o);
    return { invoiceNumber: info.invoice.invoiceNumber, info, data: info.data };
  }
  /** Generates (or reuses) the PDF file and returns its path. */
  async ensureFile(orderId) {
    const o = await this.m.Order.findByPk(orderId);
    if (!o) throw new NotFoundError("Order not found");
    const info = await this.#data(o);
    await fsp.mkdir(this.dir, { recursive: true });
    const file = path.join(this.dir, `${info.invoice.invoiceNumber}.pdf`);
    if (!fs.existsSync(file)) {
      await this.#render(info, fs.createWriteStream(file));
      await info.invoice.update({
        filePath: path.relative(process.cwd(), file),
      });
    }
    return file;
  }
  stream(inv, res) {
    res.type("application/pdf");
    this.#render(inv.info, res);
  }
  #render({ data, store, home }, out) {
    const d = new PDFDocument({ size: "A4", margin: 40 });
    d.pipe(out);
    const money = (n) => `Rs. ${round2(n).toFixed(2)}`;
    d.fontSize(20)
      .text(store, { continued: false })
      .fontSize(10)
      .fillColor("#555")
      .text(`TAX INVOICE   ${data.invoiceNumber}`)
      .text(
        `Order ${data.orderNumber}   |   Date ${new Date(data.issuedAt).toISOString().slice(0, 10)}   |   Place of supply: ${data.billTo?.state ?? home}`,
      )
      .moveDown();
    d.fillColor("#000")
      .fontSize(11)
      .text("Bill to / Ship to", { underline: true })
      .fontSize(10)
      .text(
        `${data.billTo?.fullName ?? ""}\n${data.billTo?.line1 ?? ""} ${data.billTo?.line2 ?? ""}\n${data.billTo?.city ?? ""}, ${data.billTo?.state ?? ""} ${data.billTo?.postalCode ?? ""}\nPhone: ${data.billTo?.phone ?? ""}`,
      )
      .moveDown();
    const cols = [40, 90, 290, 330, 390, 440, 500];
    const head = ["SKU", "Item", "Qty", "Rate", "GST %", "Total"];
    let y = d.y;
    d.fontSize(9).font("Helvetica-Bold");
    head.forEach((h, i) =>
      d.text(h, cols[i], y, { width: (cols[i + 1] ?? 555) - cols[i] - 4 }),
    );
    d.font("Helvetica");
    y += 16;
    d.moveTo(40, y - 3)
      .lineTo(555, y - 3)
      .stroke();
    for (const i of data.items) {
      const row = [
        i.sku,
        i.name,
        String(i.quantity),
        money(i.unitPrice),
        `${i.taxRate}%`,
        money(i.lineTotal),
      ];
      row.forEach((c, k) =>
        d.text(c, cols[k], y, { width: (cols[k + 1] ?? 555) - cols[k] - 4 }),
      );
      y += 18;
      if (y > 740) {
        d.addPage();
        y = 50;
      }
    }
    d.moveTo(40, y).lineTo(555, y).stroke();
    y += 8;
    const line = (l, v) => {
      d.text(l, 350, y, { width: 110 });
      d.text(v, 460, y, { width: 95, align: "right" });
      y += 15;
    };
    line("Subtotal", money(data.subtotal));
    if (data.discount) line("Discount", `- ${money(data.discount)}`);
    if (data.tax.cgst) {
      line("CGST", money(data.tax.cgst));
      line("SGST", money(data.tax.sgst));
    }
    if (data.tax.igst) line("IGST", money(data.tax.igst));
    line("Shipping", money(data.shippingFee));
    d.font("Helvetica-Bold");
    line("Grand total", money(data.total));
    d.font("Helvetica")
      .fontSize(8)
      .fillColor("#777")
      .text(
        "This is a computer generated invoice and needs no signature.",
        40,
        780,
      );
    d.end();
  }
}
