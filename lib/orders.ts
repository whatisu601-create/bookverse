/**
 * BookVerse supplier-fulfilment order operations.
 * Checkout intentionally remains disabled until an adult-managed merchant,
 * supplier agreement, payment provider, privacy and returns arrangements
 * have been reviewed and tested.
 */
export const LIVE_CHECKOUT_ENABLED = false as const;

export type BookOrderPaymentStatus =
  | "unpaid"
  | "paid"
  | "partially_refunded"
  | "refunded"
  | "failed";

export type BookOrderFulfilmentStatus =
  | "awaiting_payment"
  | "payment_confirmed"
  | "supplier_processing"
  | "dispatched"
  | "delivered"
  | "cancelled"
  | "refund_pending"
  | "refunded"
  | "exception";

export type BookOrder = {
  id: string;
  order_number: string;
  partner_book_id: string | null;
  supplier_id: string;
  item_title_snapshot: string;
  quantity: number;
  unit_price: number;
  currency_code: string;
  payment_status: BookOrderPaymentStatus;
  fulfilment_status: BookOrderFulfilmentStatus;
  supplier_order_reference: string | null;
  tracking_carrier: string | null;
  tracking_reference: string | null;
  dispatched_at: string | null;
  delivered_at: string | null;
  created_at: string;
  updated_at: string;
};

export const BOOK_ORDER_STATUS_LABELS: Record<BookOrderFulfilmentStatus, string> = {
  awaiting_payment: "Awaiting payment",
  payment_confirmed: "Payment confirmed",
  supplier_processing: "Supplier processing",
  dispatched: "Dispatched",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refund_pending: "Refund pending",
  refunded: "Refunded",
  exception: "Needs attention",
};
