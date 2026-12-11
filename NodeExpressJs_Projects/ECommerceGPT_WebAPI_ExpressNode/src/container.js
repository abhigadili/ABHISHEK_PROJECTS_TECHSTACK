/**
 * COMPOSITION ROOT: the only place that knows concrete classes. Everything else receives collaborators by constructor injection (DI).
 * Cycles between peer services (order <-> shipping, order <-> user ...) are broken with container.lazy(), which resolves at call time.
 */
import { container } from "./core/Container.js";
import { getModels } from "./config/models.js";
import { StorageProvider } from "./integrations/storage.js";
import { SettingsService } from "./modules/settings/settings.service.js";
import { AuditService } from "./modules/audit/audit.service.js";
import { TaxService } from "./modules/tax/tax.service.js";
import { TaxRepository } from "./modules/tax/tax.repository.js";
import {
  UserRepository,
  AddressRepository,
  SessionRepository,
} from "./modules/users/users.repository.js";
import { AuthService } from "./modules/auth/auth.service.js";
import { UserService } from "./modules/users/users.service.js";
import {
  CategoryRepository,
  CategoryService,
} from "./modules/categories/categories.service.js";
import {
  BrandRepository,
  BrandService,
} from "./modules/brands/brands.service.js";
import {
  ProductRepository,
  ProductService,
} from "./modules/products/products.service.js";
import { SearchService } from "./modules/search/search.service.js";
import { PricingService } from "./modules/coupons/pricing.service.js";
import { CouponService } from "./modules/coupons/coupons.service.js";
import {
  PromotionService,
  DiscountService,
} from "./modules/coupons/promotions.service.js";
import {
  CouponRepository,
  PromotionRepository,
  DiscountRepository,
} from "./modules/coupons/coupons.repository.js";
import {
  StockRepository,
  InventoryService,
  WarehouseService,
} from "./modules/inventory/inventory.service.js";
import { WarehouseRepository } from "./modules/inventory/inventory.repository.js";
import { CartService } from "./modules/cart/cart.service.js";
import { WishlistService } from "./modules/wishlist/wishlist.service.js";
import {
  OrderRepository,
  OrderService,
} from "./modules/orders/orders.service.js";
import { InvoiceService } from "./modules/invoices/invoices.service.js";
import { PaymentService } from "./modules/payments/payments.service.js";
import { ShippingService } from "./modules/shipping/shipping.service.js";
import { PartnerRepository } from "./modules/shipping/shipping.repository.js";
import { ReviewService } from "./modules/reviews/reviews.service.js";
import { ReturnService } from "./modules/returns/returns.service.js";
import { SellerService } from "./modules/sellers/sellers.service.js";
import { NotificationService } from "./modules/notifications/notifications.service.js";
import { AnalyticsService } from "./modules/analytics/analytics.service.js";
import { ReportService } from "./modules/reports/reports.service.js";
import {
  BannerService,
  PageService,
  HomeSectionService,
  HomeService,
} from "./modules/cms/cms.service.js";
import { buildCmsRepos } from "./modules/cms/cms.repository.js";
import { SystemService } from "./modules/system/system.service.js";
import { QueueProducer } from "./producers/queueProducer.js";
import { SocketGateway } from "./integrations/socket.js";
import { AnalyticsProjector } from "./consumers/analyticsProjector.js";

export function buildContainer() {
  const c = container;
  const m = () => c.resolve("models");
  const reg = (n, f) => c.register(n, f);
  reg("models", () => getModels());
  reg("storage", () => StorageProvider.create());
  // repositories (each bound to the models of ITS database)
  reg("userRepo", () => new UserRepository(m().user));
  reg("addressRepo", () => new AddressRepository(m().user));
  reg("sessionRepo", () => new SessionRepository(m().user));
  reg("categoryRepo", () => new CategoryRepository(m()));
  reg("brandRepo", () => new BrandRepository(m()));
  reg("productRepo", () => new ProductRepository(m()));
  reg("taxRepo", () => new TaxRepository(m()));
  reg("stockRepo", () => new StockRepository(m()));
  reg("warehouseRepo", () => new WarehouseRepository(m()));
  reg("orderRepo", () => new OrderRepository(m()));
  reg("partnerRepo", () => new PartnerRepository(m()));
  reg("couponRepo", () => new CouponRepository(m()));
  reg("promotionRepo", () => new PromotionRepository(m()));
  reg("discountRepo", () => new DiscountRepository(m()));
  reg("cmsRepos", () => buildCmsRepos(m()));
  // platform services
  reg("settingsService", () => new SettingsService({ models: m() }));
  reg("auditService", () => new AuditService({ models: m() }));
  reg(
    "taxService",
    () =>
      new TaxService({
        taxRepo: c.resolve("taxRepo"),
        settingsService: c.resolve("settingsService"),
      }),
  );
  reg(
    "authService",
    () =>
      new AuthService({
        userRepo: c.resolve("userRepo"),
        sessionRepo: c.resolve("sessionRepo"),
        models: m(),
      }),
  );
  reg(
    "userService",
    () =>
      new UserService({
        userRepo: c.resolve("userRepo"),
        addressRepo: c.resolve("addressRepo"),
        models: m(),
        auditService: c.resolve("auditService"),
        orderService: c.lazy("orderService"),
        storage: c.resolve("storage"),
      }),
  );
  // catalogue
  reg(
    "categoryService",
    () =>
      new CategoryService({
        categoryRepo: c.resolve("categoryRepo"),
        models: m(),
      }),
  );
  reg(
    "brandService",
    () =>
      new BrandService({
        brandRepo: c.resolve("brandRepo"),
        models: m(),
        storage: c.resolve("storage"),
      }),
  );
  reg(
    "pricingService",
    () =>
      new PricingService({
        models: m(),
        categoryService: c.resolve("categoryService"),
      }),
  );
  reg(
    "inventoryService",
    () =>
      new InventoryService({
        stockRepo: c.resolve("stockRepo"),
        models: m(),
        settingsService: c.resolve("settingsService"),
        productService: c.lazy("productService"),
      }),
  );
  reg("productService", () => {
    const p = new ProductService({
      productRepo: c.resolve("productRepo"),
      models: m(),
      categoryService: c.resolve("categoryService"),
      pricingService: c.resolve("pricingService"),
      inventoryService: c.resolve("inventoryService"),
      taxService: c.resolve("taxService"),
      storage: c.resolve("storage"),
      auditService: c.resolve("auditService"),
    });
    p.attachSellers(c.lazy("sellerService"));
    return p;
  });
  reg(
    "searchService",
    () =>
      new SearchService({
        models: m(),
        productService: c.resolve("productService"),
      }),
  );
  reg(
    "warehouseService",
    () => new WarehouseService({ warehouseRepo: c.resolve("warehouseRepo") }),
  );
  // marketing
  reg(
    "couponService",
    () =>
      new CouponService({
        couponRepo: c.resolve("couponRepo"),
        models: m(),
        orderService: c.lazy("orderService"),
      }),
  );
  reg(
    "promotionService",
    () =>
      new PromotionService({
        promotionRepo: c.resolve("promotionRepo"),
        models: m(),
      }),
  );
  reg(
    "discountService",
    () => new DiscountService({ discountRepo: c.resolve("discountRepo") }),
  );
  // commerce
  reg(
    "shippingService",
    () =>
      new ShippingService({
        partnerRepo: c.resolve("partnerRepo"),
        models: m(),
        settingsService: c.resolve("settingsService"),
        orderService: c.lazy("orderService"),
      }),
  );
  reg(
    "cartService",
    () =>
      new CartService({
        models: m(),
        productService: c.resolve("productService"),
        inventoryService: c.resolve("inventoryService"),
        couponService: c.resolve("couponService"),
        taxService: c.resolve("taxService"),
        shippingService: c.resolve("shippingService"),
        settingsService: c.resolve("settingsService"),
      }),
  );
  reg(
    "paymentService",
    () =>
      new PaymentService({
        models: m(),
        settingsService: c.resolve("settingsService"),
      }),
  );
  reg(
    "sellerService",
    () =>
      new SellerService({
        models: m(),
        auditService: c.resolve("auditService"),
        orderService: c.lazy("orderService"),
        productService: c.lazy("productService"),
      }),
  );
  reg(
    "orderService",
    () =>
      new OrderService({
        orderRepo: c.resolve("orderRepo"),
        models: m(),
        cartService: c.resolve("cartService"),
        inventoryService: c.resolve("inventoryService"),
        couponService: c.resolve("couponService"),
        paymentService: c.resolve("paymentService"),
        shippingService: c.resolve("shippingService"),
        taxService: c.resolve("taxService"),
        productService: c.resolve("productService"),
        sellerService: c.resolve("sellerService"),
        userService: c.resolve("userService"),
        settingsService: c.resolve("settingsService"),
      }),
  );
  reg(
    "invoiceService",
    () =>
      new InvoiceService({
        models: m(),
        orderService: c.resolve("orderService"),
        settingsService: c.resolve("settingsService"),
        userService: c.resolve("userService"),
      }),
  );
  reg(
    "wishlistService",
    () =>
      new WishlistService({
        models: m(),
        productService: c.resolve("productService"),
        inventoryService: c.resolve("inventoryService"),
        cartService: c.resolve("cartService"),
      }),
  );
  reg(
    "reviewService",
    () =>
      new ReviewService({
        models: m(),
        orderService: c.resolve("orderService"),
        productService: c.resolve("productService"),
        settingsService: c.resolve("settingsService"),
        storage: c.resolve("storage"),
      }),
  );
  reg(
    "returnService",
    () =>
      new ReturnService({
        models: m(),
        orderService: c.resolve("orderService"),
        paymentService: c.resolve("paymentService"),
        shippingService: c.resolve("shippingService"),
        inventoryService: c.resolve("inventoryService"),
        settingsService: c.resolve("settingsService"),
      }),
  );
  // messaging / realtime
  reg("queueProducer", () => new QueueProducer());
  reg("socketGateway", () => new SocketGateway());
  reg(
    "notificationService",
    () =>
      new NotificationService({
        models: m(),
        queueProducer: c.resolve("queueProducer"),
        userRepo: c.resolve("userRepo"),
        socketGateway: c.resolve("socketGateway"),
      }),
  );
  // analytics / reports / cms / system
  reg(
    "analyticsService",
    () =>
      new AnalyticsService({
        models: m(),
        orderService: c.resolve("orderService"),
        paymentService: c.resolve("paymentService"),
        returnService: c.resolve("returnService"),
        inventoryService: c.resolve("inventoryService"),
        couponService: c.resolve("couponService"),
        userRepo: c.resolve("userRepo"),
        productService: c.resolve("productService"),
      }),
  );
  reg("analyticsProjector", () => new AnalyticsProjector({ models: m() }));
  reg(
    "reportService",
    () =>
      new ReportService({
        analyticsService: c.resolve("analyticsService"),
        orderService: c.resolve("orderService"),
        inventoryService: c.resolve("inventoryService"),
        models: m(),
      }),
  );
  reg(
    "bannerService",
    () => new BannerService({ cmsRepos: c.resolve("cmsRepos") }),
  );
  reg(
    "pageService",
    () => new PageService({ cmsRepos: c.resolve("cmsRepos") }),
  );
  reg(
    "homeSectionService",
    () => new HomeSectionService({ cmsRepos: c.resolve("cmsRepos") }),
  );
  reg(
    "homeService",
    () =>
      new HomeService({
        cmsRepos: c.resolve("cmsRepos"),
        productService: c.resolve("productService"),
        categoryService: c.resolve("categoryService"),
      }),
  );
  reg("systemService", () => new SystemService());
  return c;
}
