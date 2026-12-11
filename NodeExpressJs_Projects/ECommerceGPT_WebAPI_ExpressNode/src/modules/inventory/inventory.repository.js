import { BaseRepository } from "../../repositories/BaseRepository.js";
export class WarehouseRepository extends BaseRepository {
  constructor(m) {
    super(m.inventory.Warehouse);
  }
}
