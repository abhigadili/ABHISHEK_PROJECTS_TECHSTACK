const n = (v) => (v == null ? v : Number(v));
export const itemDto = (i) => ({
  id: i.id,
  productId: i.productId,
  variantId: i.variantId,
  sku: i.sku,
  name: i.name,
  attributes: i.attributes,
  imageUrl: i.imageUrl,
  unitPrice: n(i.unitPrice),
  quantity: i.quantity,
  discount: n(i.discount),
  taxRate: n(i.taxRate),
  taxAmount: n(i.taxAmount),
  lineTotal: n(i.lineTotal),
  returnedQty: i.returnedQty,
  returnableQty: i.quantity - i.returnedQty,
});
export const orderDto = (o, { detail = false } = {}) => ({
  id: o.id,
  orderNumber: o.orderNumber,
  groupId: o.groupId,
  status: o.status,
  sellerId: o.sellerId,
  userId: o.userId,
  subtotal: n(o.subtotal),
  discount: n(o.discount),
  tax: {
    cgst: n(o.taxCgst),
    sgst: n(o.taxSgst),
    igst: n(o.taxIgst),
    total: n(o.taxTotal),
  },
  shippingFee: n(o.shippingFee),
  total: n(o.total),
  couponCode: o.couponCode,
  shippingMethod: o.shippingMethod,
  trackingNumber: o.trackingNumber,
  carrier: o.carrier,
  estimatedDelivery: o.estimatedDelivery,
  placedAt: o.placedAt,
  deliveredAt: o.deliveredAt,
  cancelledAt: o.cancelledAt,
  cancelReason: o.cancelReason,
  createdAt: o.createdAt,
  ...(o.items
    ? {
        itemCount: o.items.reduce((s, i) => s + i.quantity, 0),
        items: o.items.map(itemDto),
      }
    : {}),
  ...(detail
    ? {
        shippingAddress: o.shippingAddress,
        group: o.group && {
          groupNumber: o.group.groupNumber,
          paymentMethod: o.group.paymentMethod,
          paymentStatus: o.group.paymentStatus,
          grandTotal: n(o.group.grandTotal),
        },
        history: (o.history ?? []).map((h) => ({
          from: h.fromStatus,
          to: h.toStatus,
          note: h.note,
          at: h.createdAt,
        })),
        invoice: o.invoice && {
          invoiceNumber: o.invoice.invoiceNumber,
          issuedAt: o.invoice.issuedAt,
        },
      }
    : {}),
});
export const groupDto = (g) => ({
  id: g.id,
  groupNumber: g.groupNumber,
  paymentMethod: g.paymentMethod,
  paymentStatus: g.paymentStatus,
  couponCode: g.couponCode,
  subtotal: n(g.subtotal),
  discountTotal: n(g.discountTotal),
  taxTotal: n(g.taxTotal),
  shippingTotal: n(g.shippingTotal),
  grandTotal: n(g.grandTotal),
  shippingAddress: g.shippingAddress,
  createdAt: g.createdAt,
  ...(g.orders ? { orders: g.orders.map((o) => orderDto(o)) } : {}),
});
