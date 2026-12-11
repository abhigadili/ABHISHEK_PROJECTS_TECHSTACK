import { BaseRepository } from "../../repositories/BaseRepository.js";
export class CouponRepository extends BaseRepository {
  constructor(m) {
    super(m.marketing.Coupon);
  }
}
export class PromotionRepository extends BaseRepository {
  constructor(m) {
    super(m.marketing.Promotion);
  }
}
export class DiscountRepository extends BaseRepository {
  constructor(m) {
    super(m.marketing.Discount);
  }
}
