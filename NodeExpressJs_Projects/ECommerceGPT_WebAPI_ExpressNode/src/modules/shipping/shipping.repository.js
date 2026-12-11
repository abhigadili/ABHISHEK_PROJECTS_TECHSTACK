import { BaseRepository } from "../../repositories/BaseRepository.js";
export class PartnerRepository extends BaseRepository {
  constructor(m) {
    super(m.shipping.DeliveryPartner);
  }
}
