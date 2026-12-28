export type ItemStatus = "matched" | "pending" | "reviewing";

export type ProcessingStage =
  | "accepted"
  | "sourcing"
  | "offer_ready"
  | "invoice_issued"
  | "shipped";

export type PaymentStatus = "unpaid" | "checking" | "paid";

export type ItemFilter = "all" | "matched" | "pending";

export interface Payer {
  name: string;
  inn: string;
  kpp: string;
  address: string;
  email: string;
  isFictional: boolean;
  note: string;
}

export interface Invoice {
  number: string;
  filename: string;
  url: string;
  isTraining: boolean;
  note: string;
}

export interface OrderItem {
  id: number;
  clientName: string;
  supplierName: string | null;
  supplierSku: string | null;
  quantity: number;
  unit: string;
  unitPriceKopecks: number | null;
  lineTotalKopecks: number | null;
  shippingEta: string | null;
  status: "matched" | "pending";
}

export interface Order {
  number: string;
  paymentStatus: PaymentStatus;
  processedCount: number;
  totalCount: number;
  currency: "RUB";
  totalKopecks: number;
  payer: Payer;
  invoice: Invoice;
  items: OrderItem[];
  processingNote: string;
}

export interface DisplayItem {
  id: number;
  clientName: string;
  supplierName: string | null;
  supplierSku: string | null;
  quantity: number;
  unit: string;
  unitPriceKopecks: number | null;
  lineTotalKopecks: number | null;
  shippingEta: string | null;
  status: ItemStatus;
  simulated: boolean;
}

export interface ShippingBatch {
  etaLabel: string;
  etaRaw: string;
  items: DisplayItem[];
}
