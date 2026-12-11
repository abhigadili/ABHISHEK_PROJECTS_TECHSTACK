import { BaseRepository } from "../../repositories/BaseRepository.js";
export class TaxRepository extends BaseRepository {
  constructor(m) {
    super(m.admin.TaxRate);
  }
}
