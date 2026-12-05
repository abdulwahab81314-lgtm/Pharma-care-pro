/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type MedicineCategory = 
  | 'tablets'
  | 'syrups'
  | 'injections'
  | 'capsules'
  | 'drops'
  | 'ointments'
  | 'suspensions'
  | 'inhalers'
  | 'medical_supplies';

export type PackagingUnit =
  | 'strip'
  | 'box'
  | 'bottle'
  | 'vial'
  | 'ampoule'
  | 'tube'
  | 'sachet'
  | 'piece'
  | 'pack';

export interface Medicine {
  id: string;
  name: string;             // e.g. "Panadol 500mg" / "پیناڈول"
  genericName: string;      // e.g. "Paracetamol"
  company: string;          // e.g. "GSK Pakistan"
  category: MedicineCategory;
  barcode: string;          // e.g. "89640001001"
  batchNumber: string;      // e.g. "BAT-2026A"
  purchasePrice: number;    // Wholesale / Cost price in PKR
  salePrice: number;        // Retail price in PKR
  discountPercent: number;  // Standard discount %
  stockQty: number;         // Current stock in units
  minStockLevel: number;    // Low stock warning threshold
  unit: PackagingUnit;
  expiryDate: string;       // YYYY-MM-DD
  shelfLocation?: string;   // e.g. "Shelf A-3"
  isPrescriptionOnly?: boolean;
  notes?: string;
  image?: string;
}

export interface SaleItem {
  medicineId: string;
  medicineName: string;
  genericName: string;
  batchNumber: string;
  unitPrice: number;
  costPrice: number;
  qty: number;
  discountPercent: number;
  total: number;
}

export type PaymentMethod = 'cash' | 'bank' | 'easypaisa' | 'jazzcash' | 'card';

export interface SaleInvoice {
  id: string;
  invoiceNo: string;        // e.g. "INV-2601"
  date: string;             // ISO string
  customerId?: string;
  customerName: string;
  customerPhone?: string;
  items: SaleItem[];
  subtotal: number;
  overallDiscount: number;  // In PKR
  taxPercent: number;
  taxAmount: number;
  grandTotal: number;
  paidAmount: number;
  balanceDue: number;       // Khata / credit
  paymentMethod: PaymentMethod;
  cashierName: string;
  status: 'completed' | 'refunded' | 'partially_refunded';
  notes?: string;
}

export interface PurchaseItem {
  medicineId: string;
  medicineName: string;
  batchNumber: string;
  expiryDate: string;
  purchasePrice: number;
  salePrice: number;
  qty: number;
  total: number;
}

export interface PurchaseRecord {
  id: string;
  purchaseNo: string;       // e.g. "PO-8821"
  supplierId: string;
  supplierName: string;
  supplierInvoiceNo: string;
  purchaseDate: string;
  items: PurchaseItem[];
  totalAmount: number;
  paidAmount: number;
  balanceDue: number;
  paymentMethod: PaymentMethod;
  notes?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address?: string;
  totalPurchases: number;
  outstandingBalance: number; // Khata balance due (PKR)
  createdDate: string;
  notes?: string;
}

export interface Supplier {
  id: string;
  name: string;
  company: string;
  phone: string;
  address?: string;
  totalPurchases: number;
  outstandingBalance: number; // Amount we owe supplier (PKR)
  createdDate: string;
  notes?: string;
}

export type ExpenseCategory = 
  | 'rent'
  | 'electricity'
  | 'salaries'
  | 'transport'
  | 'maintenance'
  | 'tea_refreshment'
  | 'licenses_taxes'
  | 'other';

export interface Expense {
  id: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  paidBy: string;
  notes?: string;
}

export interface ReturnRecord {
  id: string;
  returnNo: string;
  invoiceId?: string;
  invoiceNo?: string;
  date: string;
  customerName: string;
  medicineId: string;
  medicineName: string;
  batchNumber: string;
  qty: number;
  refundAmount: number;
  condition: 'resellable' | 'damaged_expired';
  reason: string;
  restocked: boolean;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  details: string;
}

export interface UserAccount {
  id: string;
  name: string;
  role: 'admin' | 'manager' | 'salesman';
  username: string;
  phone?: string;
  pin: string;
}

export interface StoreSettings {
  storeNameUrdu: string;
  storeNameEnglish: string;
  taglineUrdu: string;
  taglineEnglish: string;
  addressUrdu: string;
  addressEnglish: string;
  phone: string;
  secondaryPhone?: string;
  drugLicenseNo: string;
  ntnNo: string;
  taxRatePercent: number;
  currencySymbol: string;
  receiptThermalWidth: '58mm' | '80mm' | 'A4';
  defaultLanguage: 'ur' | 'en';
  footerNoteUrdu: string;
  footerNoteEnglish: string;
  logoUrl?: string;
  branchName: string;
}

export interface NotificationItem {
  id: string;
  type: 'expiry' | 'low_stock' | 'credit' | 'payable';
  title: string;
  message: string;
  date: string;
  severity: 'danger' | 'warning' | 'info';
  medicineId?: string;
}
