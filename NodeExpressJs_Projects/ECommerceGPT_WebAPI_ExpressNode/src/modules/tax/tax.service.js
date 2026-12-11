/** Tax management (India GST): HSN-based rates, CGST+SGST for intra-state supply, IGST for inter-state, tax summary reports. */
import { CrudService } from "../../core/CrudService.js";
import { round2, percentOf } from "../../utils/money.js";
import { cached, invalidate } from "../../utils/cache.js";

export class TaxService extends CrudService {
  constructor({ taxRepo, settingsService }) {
    super(taxRepo, {
      label: "Tax rate",
      searchFields: ["hsnCode", "description"],
      sortable: ["hsnCode", "gstRate", "id"],
      defaultOrder: [["hsnCode", "ASC"]],
    });
    this.settings = settingsService;
  }
  async afterSave() {
    await invalidate("tax");
  }
  async rateForHsn(hsn, fallback = 18) {
    if (!hsn) return fallback;
    const rows = await cached("tax", "all", 600, async () =>
      (await this.repo.findAll({ isActive: true })).map((r) => r.toJSON()),
    );
    const r = rows.find((x) => x.hsnCode === hsn);
    return r ? Number(r.gstRate) : fallback;
  }
  /** Splits GST on a taxable value: same state -> CGST + SGST (half each), different state -> IGST. */
  split({ taxable, rate, sellerState, shipToState }) {
    const total = percentOf(taxable, rate);
    const intra =
      String(sellerState).trim().toLowerCase() ===
      String(shipToState).trim().toLowerCase();
    if (intra) {
      const half = round2(total / 2);
      return {
        cgst: half,
        sgst: round2(total - half),
        igst: 0,
        total,
        type: "CGST+SGST",
      };
    }
    return { cgst: 0, sgst: 0, igst: total, total, type: "IGST" };
  }
  async homeState() {
    return this.settings.get("store_state", "Karnataka");
  }
}
