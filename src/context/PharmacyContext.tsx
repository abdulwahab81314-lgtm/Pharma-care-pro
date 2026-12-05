/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Medicine,
  Customer,
  Supplier,
  SaleInvoice,
  SaleItem,
  PurchaseRecord,
  Expense,
  ReturnRecord,
  AuditLog,
  StoreSettings,
  UserAccount,
  NotificationItem,
  PaymentMethod
} from '../types/pharmacy';
import {
  initialMedicines,
  initialCustomers,
  initialSuppliers,
  initialSales,
  initialPurchases,
  initialExpenses,
  initialSettings,
  initialUsers,
  initialAuditLogs
} from '../data/initialData';
import { translations } from '../utils/translations';

interface PharmacyContextType {
  // Localization & Theme
  language: 'ur' | 'en';
  setLanguage: (lang: 'ur' | 'en') => void;
  t: typeof translations['ur'];
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;

  // Active User & Permissions
  currentUser: UserAccount;
  switchUser: (userId: string) => void;
  users: UserAccount[];

  // Settings
  settings: StoreSettings;
  updateSettings: (newSettings: Partial<StoreSettings>) => void;

  // Medicines
  medicines: Medicine[];
  addMedicine: (medicine: Omit<Medicine, 'id'>) => Medicine;
  updateMedicine: (id: string, updates: Partial<Medicine>) => void;
  deleteMedicine: (id: string) => void;
  adjustStock: (id: string, deltaQty: number, reason: string) => void;

  // Sales & Billing
  sales: SaleInvoice[];
  createSale: (saleData: {
    customerName: string;
    customerId?: string;
    customerPhone?: string;
    items: SaleItem[];
    subtotal: number;
    overallDiscount: number;
    taxPercent: number;
    taxAmount: number;
    grandTotal: number;
    paidAmount: number;
    balanceDue: number;
    paymentMethod: PaymentMethod;
    notes?: string;
  }) => SaleInvoice;
  refundSale: (invoiceId: string, reason: string) => void;

  // Purchases
  purchases: PurchaseRecord[];
  addPurchase: (purchaseData: Omit<PurchaseRecord, 'id' | 'purchaseNo'>) => PurchaseRecord;

  // Customers
  customers: Customer[];
  addCustomer: (cust: Omit<Customer, 'id' | 'totalPurchases' | 'outstandingBalance' | 'createdDate'>) => Customer;
  updateCustomer: (id: string, updates: Partial<Customer>) => void;
  recordCustomerPayment: (customerId: string, amount: number, notes?: string) => void;
  selectedCustomerForPOS: Customer | null;
  setSelectedCustomerForPOS: (cust: Customer | null) => void;
  registerCustomerAndStartBill: (custData: Omit<Customer, 'id' | 'totalPurchases' | 'createdDate'>) => Customer;

  // Suppliers
  suppliers: Supplier[];
  addSupplier: (supp: Omit<Supplier, 'id' | 'totalPurchases' | 'outstandingBalance' | 'createdDate'>) => Supplier;
  updateSupplier: (id: string, updates: Partial<Supplier>) => void;
  recordSupplierPayment: (supplierId: string, amount: number, notes?: string) => void;

  // Expenses
  expenses: Expense[];
  addExpense: (expense: Omit<Expense, 'id' | 'date'>) => Expense;
  deleteExpense: (id: string) => void;

  // Returns
  returns: ReturnRecord[];
  processReturn: (returnData: Omit<ReturnRecord, 'id' | 'returnNo' | 'date'>) => ReturnRecord;

  // Audit Logs
  auditLogs: AuditLog[];
  addAuditLog: (action: string, details: string) => void;

  // Notifications
  notifications: NotificationItem[];
  dismissNotification: (id: string) => void;

  // Receipt Modal State
  selectedInvoiceForReceipt: SaleInvoice | null;
  openReceiptModal: (invoice: SaleInvoice) => void;
  closeReceiptModal: () => void;

  // Data Persistence & Backup
  exportDataJson: () => void;
  importDataJson: (jsonString: string) => boolean;
  resetAllDataToDemo: () => void;
}

const PharmacyContext = createContext<PharmacyContextType | undefined>(undefined);

export const PharmacyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load initial states with localStorage fallback
  const [language, setLanguageState] = useState<'ur' | 'en'>(() => {
    return (localStorage.getItem('al_shifa_lang') as 'ur' | 'en') || 'ur';
  });

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('al_shifa_theme') as 'light' | 'dark') || 'light';
  });

  const [activeTab, setActiveTab] = useState<string>('dashboard');

  const [settings, setSettings] = useState<StoreSettings>(() => {
    const saved = localStorage.getItem('al_shifa_settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (!parsed.logoUrl || parsed.logoUrl.includes('1794327147615')) {
          parsed.logoUrl = '/src/assets/images/pharmacy_app_logo_3d_1794329426618.jpg';
        }
        return parsed;
      } catch {
        return initialSettings;
      }
    }
    return initialSettings;
  });

  const [users] = useState<UserAccount[]>(initialUsers);
  const [currentUser, setCurrentUser] = useState<UserAccount>(() => {
    const savedId = localStorage.getItem('al_shifa_active_user');
    const match = initialUsers.find(u => u.id === savedId);
    return match || initialUsers[0];
  });

  const [medicines, setMedicines] = useState<Medicine[]>(() => {
    const saved = localStorage.getItem('al_shifa_medicines');
    return saved ? JSON.parse(saved) : initialMedicines;
  });

  const [sales, setSales] = useState<SaleInvoice[]>(() => {
    const saved = localStorage.getItem('al_shifa_sales');
    return saved ? JSON.parse(saved) : initialSales;
  });

  const [purchases, setPurchases] = useState<PurchaseRecord[]>(() => {
    const saved = localStorage.getItem('al_shifa_purchases');
    return saved ? JSON.parse(saved) : initialPurchases;
  });

  const [customers, setCustomers] = useState<Customer[]>(() => {
    const saved = localStorage.getItem('al_shifa_customers');
    return saved ? JSON.parse(saved) : initialCustomers;
  });

  const [suppliers, setSuppliers] = useState<Supplier[]>(() => {
    const saved = localStorage.getItem('al_shifa_suppliers');
    return saved ? JSON.parse(saved) : initialSuppliers;
  });

  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem('al_shifa_expenses');
    return saved ? JSON.parse(saved) : initialExpenses;
  });

  const [returns, setReturns] = useState<ReturnRecord[]>(() => {
    const saved = localStorage.getItem('al_shifa_returns');
    return saved ? JSON.parse(saved) : [];
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    const saved = localStorage.getItem('al_shifa_audit_logs');
    return saved ? JSON.parse(saved) : initialAuditLogs;
  });

  const [dismissedNotifications, setDismissedNotifications] = useState<string[]>([]);
  const [selectedInvoiceForReceipt, setSelectedInvoiceForReceipt] = useState<SaleInvoice | null>(null);
  const [selectedCustomerForPOS, setSelectedCustomerForPOS] = useState<Customer | null>(null);

  // Sync Language & RTL to HTML root
  const setLanguage = (lang: 'ur' | 'en') => {
    setLanguageState(lang);
    localStorage.setItem('al_shifa_lang', lang);
  };

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ur' ? 'rtl' : 'ltr';
  }, [language]);

  // Sync Theme
  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    localStorage.setItem('al_shifa_theme', nextTheme);
  };

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Sync data to localStorage
  useEffect(() => {
    localStorage.setItem('al_shifa_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('al_shifa_medicines', JSON.stringify(medicines));
  }, [medicines]);

  useEffect(() => {
    localStorage.setItem('al_shifa_sales', JSON.stringify(sales));
  }, [sales]);

  useEffect(() => {
    localStorage.setItem('al_shifa_purchases', JSON.stringify(purchases));
  }, [purchases]);

  useEffect(() => {
    localStorage.setItem('al_shifa_customers', JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem('al_shifa_suppliers', JSON.stringify(suppliers));
  }, [suppliers]);

  useEffect(() => {
    localStorage.setItem('al_shifa_expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('al_shifa_returns', JSON.stringify(returns));
  }, [returns]);

  useEffect(() => {
    localStorage.setItem('al_shifa_audit_logs', JSON.stringify(auditLogs));
  }, [auditLogs]);

  const addAuditLog = (action: string, details: string) => {
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      user: currentUser.name,
      action,
      details
    };
    setAuditLogs(prev => [newLog, ...prev.slice(0, 99)]);
  };

  const switchUser = (userId: string) => {
    const found = users.find(u => u.id === userId);
    if (found) {
      setCurrentUser(found);
      localStorage.setItem('al_shifa_active_user', found.id);
      addAuditLog('یوزر تبدیلی (Switch User)', `فعال یوزر تبدیل ہو کر ${found.name} ہو گیا`);
    }
  };

  const updateSettings = (newSettings: Partial<StoreSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
    addAuditLog('سیٹنگز تبدیلی (Settings Updated)', 'فارمیسی کی ترتیبات میں ترامیم کی گئیں');
  };

  // Medicine Actions
  const addMedicine = (medData: Omit<Medicine, 'id'>): Medicine => {
    const newMed: Medicine = {
      ...medData,
      id: `med-${Date.now()}`
    };
    setMedicines(prev => [newMed, ...prev]);
    addAuditLog('نئی دوا شامل کی (Add Medicine)', `${newMed.name} (${newMed.company}) اسٹاک ${newMed.stockQty} میں شامل کی گئی`);
    return newMed;
  };

  const updateMedicine = (id: string, updates: Partial<Medicine>) => {
    setMedicines(prev =>
      prev.map(m => (m.id === id ? { ...m, ...updates } : m))
    );
    addAuditLog('دوا میں ترمیم (Edit Medicine)', `دوا ID ${id} کی معلومات اپ ڈیٹ ہوئیں`);
  };

  const deleteMedicine = (id: string) => {
    const target = medicines.find(m => m.id === id);
    setMedicines(prev => prev.filter(m => m.id !== id));
    addAuditLog('دوا حذف کی گئی (Delete Medicine)', `${target?.name || id} کو سسٹم سے ڈیلیٹ کر دیا گیا`);
  };

  const adjustStock = (id: string, deltaQty: number, reason: string) => {
    setMedicines(prev =>
      prev.map(m => {
        if (m.id === id) {
          const updatedQty = Math.max(0, m.stockQty + deltaQty);
          return { ...m, stockQty: updatedQty };
        }
        return m;
      })
    );
    const target = medicines.find(m => m.id === id);
    addAuditLog('اسٹاک ایڈجسٹمنٹ (Stock Adjust)', `${target?.name}: مقدار میں ${deltaQty > 0 ? '+' : ''}${deltaQty} کی تبدیلی کی گئی (وجہ: ${reason})`);
  };

  // Sales Actions
  const createSale = (saleData: {
    customerName: string;
    customerId?: string;
    customerPhone?: string;
    items: SaleItem[];
    subtotal: number;
    overallDiscount: number;
    taxPercent: number;
    taxAmount: number;
    grandTotal: number;
    paidAmount: number;
    balanceDue: number;
    paymentMethod: PaymentMethod;
    notes?: string;
  }): SaleInvoice => {
    const invoiceNo = `INV-2026-${sales.length + 101}`;
    const newInvoice: SaleInvoice = {
      ...saleData,
      id: `inv-${Date.now()}`,
      invoiceNo,
      date: new Date().toISOString(),
      cashierName: currentUser.name,
      status: 'completed'
    };

    // 1. Decrement medicine stock automatically
    setMedicines(prevMeds => {
      const updated = [...prevMeds];
      for (const item of saleData.items) {
        const medIndex = updated.findIndex(m => m.id === item.medicineId);
        if (medIndex !== -1) {
          const curQty = updated[medIndex].stockQty;
          updated[medIndex] = {
            ...updated[medIndex],
            stockQty: Math.max(0, curQty - item.qty)
          };
        }
      }
      return updated;
    });

    // 2. If customer specified, update their totalPurchases and outstanding khata balance
    if (saleData.customerId) {
      setCustomers(prevCusts =>
        prevCusts.map(c => {
          if (c.id === saleData.customerId) {
            return {
              ...c,
              totalPurchases: c.totalPurchases + saleData.grandTotal,
              outstandingBalance: c.outstandingBalance + saleData.balanceDue
            };
          }
          return c;
        })
      );
    }

    setSales(prev => [newInvoice, ...prev]);
    addAuditLog('سیلز انوائس (POS Sale)', `بل نمبر ${invoiceNo} کل ${saleData.grandTotal} روپے کا جاری ہوا۔ گاہک: ${saleData.customerName}`);

    return newInvoice;
  };

  const refundSale = (invoiceId: string, reason: string) => {
    const invoice = sales.find(s => s.id === invoiceId);
    if (!invoice || invoice.status === 'refunded') return;

    // Restock items
    setMedicines(prevMeds => {
      const updated = [...prevMeds];
      for (const item of invoice.items) {
        const idx = updated.findIndex(m => m.id === item.medicineId);
        if (idx !== -1) {
          updated[idx] = {
            ...updated[idx],
            stockQty: updated[idx].stockQty + item.qty
          };
        }
      }
      return updated;
    });

    // Update customer balance if khata was involved
    if (invoice.customerId && invoice.balanceDue > 0) {
      setCustomers(prevCusts =>
        prevCusts.map(c => {
          if (c.id === invoice.customerId) {
            return {
              ...c,
              outstandingBalance: Math.max(0, c.outstandingBalance - invoice.balanceDue)
            };
          }
          return c;
        })
      );
    }

    setSales(prev =>
      prev.map(s => (s.id === invoiceId ? { ...s, status: 'refunded', notes: `${s.notes || ''} [Refunded: ${reason}]` } : s))
    );

    addAuditLog('بل منسوخی / ریفنڈ (Sale Refunded)', `انوائس ${invoice.invoiceNo} منسوخ کی گئی اور ادویات واپس اسٹاک میں جمع کی گئیں۔ وجہ: ${reason}`);
  };

  // Purchases Action
  const addPurchase = (purchaseData: Omit<PurchaseRecord, 'id' | 'purchaseNo'>): PurchaseRecord => {
    const purchaseNo = `PO-2026-${purchases.length + 501}`;
    const newRecord: PurchaseRecord = {
      ...purchaseData,
      id: `po-${Date.now()}`,
      purchaseNo
    };

    // 1. Increment medicine stock and update purchase price
    setMedicines(prevMeds => {
      const updated = [...prevMeds];
      for (const item of purchaseData.items) {
        const idx = updated.findIndex(m => m.id === item.medicineId);
        if (idx !== -1) {
          updated[idx] = {
            ...updated[idx],
            stockQty: updated[idx].stockQty + item.qty,
            purchasePrice: item.purchasePrice,
            salePrice: item.salePrice || updated[idx].salePrice,
            batchNumber: item.batchNumber || updated[idx].batchNumber,
            expiryDate: item.expiryDate || updated[idx].expiryDate
          };
        }
      }
      return updated;
    });

    // 2. Update supplier outstanding balance & total purchases
    setSuppliers(prevSupps =>
      prevSupps.map(s => {
        if (s.id === purchaseData.supplierId) {
          return {
            ...s,
            totalPurchases: s.totalPurchases + purchaseData.totalAmount,
            outstandingBalance: s.outstandingBalance + purchaseData.balanceDue
          };
        }
        return s;
      })
    );

    setPurchases(prev => [newRecord, ...prev]);
    addAuditLog('نئی خریداری درج کی (Purchase Record)', `سپلائر ${purchaseData.supplierName} سے کل رقم ${purchaseData.totalAmount} روپے کی ادویات خریدی گئیں`);

    return newRecord;
  };

  // Customer Actions
  const addCustomer = (custData: Omit<Customer, 'id' | 'totalPurchases' | 'outstandingBalance' | 'createdDate'>): Customer => {
    const newCustomer: Customer = {
      ...custData,
      id: `cust-${Date.now()}`,
      totalPurchases: 0,
      outstandingBalance: 0,
      createdDate: new Date().toISOString().split('T')[0]
    };
    setCustomers(prev => [newCustomer, ...prev]);
    addAuditLog('نیا گاہک رجسٹرڈ (Customer Added)', `${newCustomer.name} (${newCustomer.phone}) کو کھاتہ رجسٹر میں شامل کیا گیا`);
    return newCustomer;
  };

  const updateCustomer = (id: string, updates: Partial<Customer>) => {
    setCustomers(prev => prev.map(c => (c.id === id ? { ...c, ...updates } : c)));
    addAuditLog('کسٹمر معلومات میں ترمیم (Edit Customer)', `کسٹمر ID ${id} کا ریکارڈ اپ ڈیٹ ہوا`);
  };

  const recordCustomerPayment = (customerId: string, amount: number, notes?: string) => {
    const cust = customers.find(c => c.id === customerId);
    if (!cust) return;

    setCustomers(prev =>
      prev.map(c => {
        if (c.id === customerId) {
          return {
            ...c,
            outstandingBalance: Math.max(0, c.outstandingBalance - amount)
          };
        }
        return c;
      })
    );

    addAuditLog('گاہک سے رقم وصولی (Customer Payment Received)', `${cust.name} سے کھاتے میں ${amount} روپے وصول ہوئے۔ نوٹ: ${notes || 'نقد وصولی'}`);
  };

  const registerCustomerAndStartBill = (custData: Omit<Customer, 'id' | 'totalPurchases' | 'createdDate'>): Customer => {
    const newCustomer: Customer = {
      ...custData,
      id: `cust-${Date.now()}`,
      totalPurchases: 0,
      outstandingBalance: custData.outstandingBalance || 0,
      createdDate: new Date().toISOString().split('T')[0]
    };
    setCustomers(prev => [newCustomer, ...prev]);
    setSelectedCustomerForPOS(newCustomer);
    setActiveTab('pos');
    addAuditLog('نیا گاہک و فوری بل (New Customer & Bill)', `${newCustomer.name} (${newCustomer.phone}) رجسٹر ہوا اور فوری بلنگ شروع کی گئی`);
    return newCustomer;
  };

  // Supplier Actions
  const addSupplier = (suppData: Omit<Supplier, 'id' | 'totalPurchases' | 'outstandingBalance' | 'createdDate'>): Supplier => {
    const newSupplier: Supplier = {
      ...suppData,
      id: `supp-${Date.now()}`,
      totalPurchases: 0,
      outstandingBalance: 0,
      createdDate: new Date().toISOString().split('T')[0]
    };
    setSuppliers(prev => [newSupplier, ...prev]);
    addAuditLog('نیا سپلائر رجسٹرڈ (Supplier Added)', `${newSupplier.name} (${newSupplier.company}) رجسٹر کیا گیا`);
    return newSupplier;
  };

  const updateSupplier = (id: string, updates: Partial<Supplier>) => {
    setSuppliers(prev => prev.map(s => (s.id === id ? { ...s, ...updates } : s)));
    addAuditLog('سپلائر معلومات میں ترمیم (Edit Supplier)', `سپلائر ID ${id} کا ریکارڈ اپ ڈیٹ ہوا`);
  };

  const recordSupplierPayment = (supplierId: string, amount: number, notes?: string) => {
    const supp = suppliers.find(s => s.id === supplierId);
    if (!supp) return;

    setSuppliers(prev =>
      prev.map(s => {
        if (s.id === supplierId) {
          return {
            ...s,
            outstandingBalance: Math.max(0, s.outstandingBalance - amount)
          };
        }
        return s;
      })
    );

    addAuditLog('سپلائر کو ادائیگی (Supplier Payment)', `${supp.name} کو ${amount} روپے کی ادائیگی کی گئی۔ نوٹ: ${notes || 'بینک/نقد'}`);
  };

  // Expense Actions
  const addExpense = (expData: Omit<Expense, 'id' | 'date'>): Expense => {
    const newExp: Expense = {
      ...expData,
      id: `exp-${Date.now()}`,
      date: new Date().toISOString().split('T')[0]
    };
    setExpenses(prev => [newExp, ...prev]);
    addAuditLog('نیا خرچہ درج ہوا (Expense Added)', `${newExp.title}: ${newExp.amount} روپے (${newExp.category})`);
    return newExp;
  };

  const deleteExpense = (id: string) => {
    const target = expenses.find(e => e.id === id);
    setExpenses(prev => prev.filter(e => e.id !== id));
    addAuditLog('خرچہ ڈیلیٹ ہوا (Expense Deleted)', `${target?.title}: ${target?.amount} روپے`);
  };

  // Returns Actions
  const processReturn = (returnData: Omit<ReturnRecord, 'id' | 'returnNo' | 'date'>): ReturnRecord => {
    const returnNo = `RET-2026-${returns.length + 1}`;
    const newReturn: ReturnRecord = {
      ...returnData,
      id: `ret-${Date.now()}`,
      returnNo,
      date: new Date().toISOString()
    };

    // If condition is resellable, restock into medicine quantity
    if (returnData.condition === 'resellable' && returnData.restocked) {
      setMedicines(prev =>
        prev.map(m => (m.id === returnData.medicineId ? { ...m, stockQty: m.stockQty + returnData.qty } : m))
      );
    }

    setReturns(prev => [newReturn, ...prev]);
    addAuditLog('دوا کی واپسی درج ہوئی (Medicine Return)', `${returnData.medicineName} (${returnData.qty} عدد) گاہک ${returnData.customerName} سے واپس ہوئی۔ ریفنڈ: ${returnData.refundAmount} روپے`);

    return newReturn;
  };

  // Computed Real-time Notifications
  const now = new Date();
  const thirtyDaysLater = new Date();
  thirtyDaysLater.setDate(now.getDate() + 30);

  const notifications: NotificationItem[] = [];

  // Low stock notifications
  medicines.forEach(m => {
    if (m.stockQty <= m.minStockLevel) {
      notifications.push({
        id: `notif-low-${m.id}`,
        type: 'low_stock',
        title: language === 'ur' ? 'کم اسٹاک کی اطلاع' : 'Low Stock Warning',
        message: `${m.name} کا اسٹاک صرف ${m.stockQty} باقی رہ گیا ہے (کم از کم حد: ${m.minStockLevel})`,
        date: new Date().toISOString(),
        severity: m.stockQty === 0 ? 'danger' : 'warning',
        medicineId: m.id
      });
    }

    // Expiry notifications
    if (m.expiryDate) {
      const expDate = new Date(m.expiryDate);
      const diffDays = Math.ceil((expDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays <= 0) {
        notifications.push({
          id: `notif-exp-${m.id}`,
          type: 'expiry',
          title: language === 'ur' ? 'دوا ایکسپائر ہو چکی ہے' : 'Medicine Expired',
          message: `${m.name} (بیچ: ${m.batchNumber}) ایکسپائر ہو چکی ہے۔ اس کی فروخت روک دی گئی ہے۔`,
          date: new Date().toISOString(),
          severity: 'danger',
          medicineId: m.id
        });
      } else if (diffDays <= 30) {
        notifications.push({
          id: `notif-exp30-${m.id}`,
          type: 'expiry',
          title: language === 'ur' ? 'جلد ایکسپائر ہونے والی دوا' : 'Expiring Soon (<30 Days)',
          message: `${m.name} کے ایکسپائر ہونے میں صرف ${diffDays} دن باقی ہیں۔`,
          date: new Date().toISOString(),
          severity: 'warning',
          medicineId: m.id
        });
      }
    }
  });

  const activeNotifications = notifications.filter(n => !dismissedNotifications.includes(n.id));

  const dismissNotification = (id: string) => {
    setDismissedNotifications(prev => [...prev, id]);
  };

  // Receipt Modal
  const openReceiptModal = (invoice: SaleInvoice) => {
    setSelectedInvoiceForReceipt(invoice);
  };

  const closeReceiptModal = () => {
    setSelectedInvoiceForReceipt(null);
  };

  // Backup & Recovery
  const exportDataJson = () => {
    const fullBackup = {
      exportDate: new Date().toISOString(),
      appName: 'Al-Shifa Medical Store Management System',
      version: '1.0',
      settings,
      medicines,
      sales,
      purchases,
      customers,
      suppliers,
      expenses,
      returns,
      auditLogs
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(fullBackup, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `al_shifa_pharmacy_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    addAuditLog('ڈیٹا بیک اپ ایکسپورٹ (Data Backup Exported)', 'مکمل میڈیکل اسٹور ڈیٹا بیس کی بیک اپ فائل محفوظ کی گئی');
  };

  const importDataJson = (jsonString: string): boolean => {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed.medicines && Array.isArray(parsed.medicines)) {
        if (parsed.settings) setSettings(parsed.settings);
        if (parsed.medicines) setMedicines(parsed.medicines);
        if (parsed.sales) setSales(parsed.sales);
        if (parsed.purchases) setPurchases(parsed.purchases);
        if (parsed.customers) setCustomers(parsed.customers);
        if (parsed.suppliers) setSuppliers(parsed.suppliers);
        if (parsed.expenses) setExpenses(parsed.expenses);
        if (parsed.returns) setReturns(parsed.returns);
        if (parsed.auditLogs) setAuditLogs(parsed.auditLogs);

        addAuditLog('ڈیٹا ری اسٹور (Data Restored)', 'بیک اپ فائل سے مکمل ڈیٹا کامیابی سے ری اسٹور کر لیا گیا');
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const resetAllDataToDemo = () => {
    setSettings(initialSettings);
    setMedicines(initialMedicines);
    setSales(initialSales);
    setPurchases(initialPurchases);
    setCustomers(initialCustomers);
    setSuppliers(initialSuppliers);
    setExpenses(initialExpenses);
    setReturns([]);
    setAuditLogs(initialAuditLogs);
    setDismissedNotifications([]);
    localStorage.clear();
    addAuditLog('سسٹم ری سیٹ (Factory Reset)', 'سافٹ ویئر کو اصل ڈیمو ڈیٹا پر ری سیٹ کر دیا گیا');
  };

  const currentTranslations = translations[language];

  return (
    <PharmacyContext.Provider
      value={{
        language,
        setLanguage,
        t: currentTranslations,
        theme,
        toggleTheme,
        activeTab,
        setActiveTab,
        currentUser,
        switchUser,
        users,
        settings,
        updateSettings,
        medicines,
        addMedicine,
        updateMedicine,
        deleteMedicine,
        adjustStock,
        sales,
        createSale,
        refundSale,
        purchases,
        addPurchase,
        customers,
        addCustomer,
        updateCustomer,
        recordCustomerPayment,
        selectedCustomerForPOS,
        setSelectedCustomerForPOS,
        registerCustomerAndStartBill,
        suppliers,
        addSupplier,
        updateSupplier,
        recordSupplierPayment,
        expenses,
        addExpense,
        deleteExpense,
        returns,
        processReturn,
        auditLogs,
        addAuditLog,
        notifications: activeNotifications,
        dismissNotification,
        selectedInvoiceForReceipt,
        openReceiptModal,
        closeReceiptModal,
        exportDataJson,
        importDataJson,
        resetAllDataToDemo
      }}
    >
      {children}
    </PharmacyContext.Provider>
  );
};

export const usePharmacy = () => {
  const context = useContext(PharmacyContext);
  if (!context) {
    throw new Error('usePharmacy must be used within a PharmacyProvider');
  }
  return context;
};
