import path from 'node:path';

/** Kafka topics (domain events, fan-out). One topic per producing bounded context. */
export const Topics = {
  User: 'ecomjs.user-events', Product: 'ecomjs.product-events', Order: 'ecomjs.order-events', Inventory: 'ecomjs.inventory-events',
  Payment: 'ecomjs.payment-events', Shipping: 'ecomjs.shipping-events', Review: 'ecomjs.review-events', Audit: 'ecomjs.audit-events', Cart: 'ecomjs.cart-events',
} as const;
export const AllTopics = Object.values(Topics);

/** RabbitMQ work queues (commands, point-to-point, with retry + dead-letter queue). */
export const Queues = {
  InventoryCommands: 'ecomjs.inventory.commands', PaymentCommands: 'ecomjs.payment.commands', ShippingCommands: 'ecomjs.shipping.commands', NotificationEmail: 'ecomjs.notification.email',
} as const;

/** Message envelope used on both brokers. */
export interface Envelope<T = any> { id: string; type: string; occurredAt: string; correlationId?: string; source: string; payload: T }

export const Roles = { Admin: 'Admin', Manager: 'Manager', Customer: 'Customer', Service: 'Service' } as const;
export const ALLOWED_USER_ROLES = ['Admin', 'Manager', 'Customer'];

// ---------------- event / command type names
export const Evt = {
  UserRegistered: 'UserRegistered', ProductCreated: 'ProductCreated', ProductRatingChanged: 'ProductRatingChanged',
  OrderPlaced: 'OrderPlaced', OrderConfirmed: 'OrderConfirmed', OrderCancelled: 'OrderCancelled', OrderStatusChanged: 'OrderStatusChanged',
  StockReserved: 'StockReserved', StockReservationFailed: 'StockReservationFailed', StockReleased: 'StockReleased', StockCommitted: 'StockCommitted', StockRestocked: 'StockRestocked',
  PaymentSucceeded: 'PaymentSucceeded', PaymentFailed: 'PaymentFailed', RefundCompleted: 'RefundCompleted', RefundFailed: 'RefundFailed',
  ShipmentCreated: 'ShipmentCreated', ShipmentStatusChanged: 'ShipmentStatusChanged',
  ReviewCreated: 'ReviewCreated', AuditRecorded: 'AuditRecorded', CartAbandoned: 'CartAbandoned', ReturnStatusChanged: 'ReturnStatusChanged',
} as const;
export const Cmd = {
  ReserveStock: 'ReserveStock', ReleaseStock: 'ReleaseStock', CommitStock: 'CommitStock', RestockItems: 'RestockItems',
  ProcessPayment: 'ProcessPayment', RefundPayment: 'RefundPayment', CreateShipment: 'CreateShipment', SendEmail: 'SendEmail',
} as const;

export interface OrderLine { productId: string; sku: string; name: string; unitPrice: number; quantity: number; orderItemId?: string }
export interface Address { fullName: string; line1: string; line2?: string | null; city: string; state: string; postalCode: string; country?: string; phone?: string | null }

// ---------------- Strategy pattern: shipping carriers/rates (shared by Order for the quote and Shipping for the shipment)
export interface ShippingStrategy { method: string; carrier: string; etaDays: number; cost(quantity: number, country?: string): number }
const intl = (country?: string) => (country && country.toLowerCase() !== 'india' ? 1.8 : 1);
export const ShippingStrategies: Record<string, ShippingStrategy> = {
  standard: { method: 'standard', carrier: 'BlueDart', etaDays: 5, cost: (q, c) => Math.round((90 + 15 * q) * intl(c)) },
  express: { method: 'express', carrier: 'FedEx', etaDays: 2, cost: (q, c) => Math.round((200 + 15 * q) * intl(c)) },
  overnight: { method: 'overnight', carrier: 'DHL', etaDays: 1, cost: (q, c) => Math.round((400 + 25 * q) * intl(c)) },
};
export const shippingFor = (method?: string) => ShippingStrategies[(method || 'standard').toLowerCase()];

export const PAYMENT_METHODS = ['card', 'upi', 'netbanking', 'wallet', 'cod'];

/** Absolute path of the inventory proto (shared by the gRPC server and its clients). */
export const INVENTORY_PROTO = path.resolve(__dirname, '..', 'proto', 'inventory.proto');
export const GrpcPorts = { inventory: 23204 };
