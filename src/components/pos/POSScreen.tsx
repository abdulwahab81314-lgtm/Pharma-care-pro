/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import { Medicine, SaleItem, Customer, PaymentMethod } from '../../types/pharmacy';
import { formatCurrency } from '../../utils/formatters';
import {
  Search,
  Barcode,
  Trash2,
  Plus,
  Minus,
  CheckCircle2,
  AlertCircle,
  PauseCircle,
  PlayCircle,
  User,
  CreditCard,
  Banknote,
  Receipt,
  RotateCcw,
  UserPlus,
  X,
  Printer,
  Zap
} from 'lucide-react';
import { printReceiptDirectly } from '../../utils/printReceipt';

export const POSScreen: React.FC = () => {
  const {
    t,
    language,
    medicines,
    customers,
    createSale,
    openReceiptModal,
    settings,
    selectedCustomerForPOS,
    setSelectedCustomerForPOS,
    registerCustomerAndStartBill
  } = usePharmacy();

  // Search & Barcode
  const [searchTerm, setSearchTerm] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Cart
  const [cartItems, setCartItems] = useState<SaleItem[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [walkInName, setWalkInName] = useState(language === 'ur' ? 'عام گاہک (Walk-in)' : 'Walk-in Customer');
  const [overallDiscount, setOverallDiscount] = useState<number>(0);
  const [taxPercent, setTaxPercent] = useState<number>(settings.taxRatePercent || 0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [amountTendered, setAmountTendered] = useState<number>(0);
  const [notes, setNotes] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Auto-print preference (defaults to true for instant printing)
  const [autoPrintOnCheckout, setAutoPrintOnCheckout] = useState<boolean>(() => {
    const saved = localStorage.getItem('alshifa_pos_autoprint');
    return saved !== null ? saved === 'true' : true;
  });

  const toggleAutoPrint = (val: boolean) => {
    setAutoPrintOnCheckout(val);
    localStorage.setItem('alshifa_pos_autoprint', String(val));
  };

  // Hold Carts (Queue)
  const [heldCarts, setHeldCarts] = useState<{ id: string; time: string; items: SaleItem[]; customer: string }[]>([]);

  // On-counter Quick Customer Modal state
  const [isPOSCustomerModalOpen, setIsPOSCustomerModalOpen] = useState(false);
  const [quickCustName, setQuickCustName] = useState('');
  const [quickCustPhone, setQuickCustPhone] = useState('');
  const [quickCustAddress, setQuickCustAddress] = useState('');
  const [quickCustBalance, setQuickCustBalance] = useState<number>(0);
  const [quickCustError, setQuickCustError] = useState('');

  // Quantity Picker Modal state (when clicking any tablet/injection/medicine)
  const [qtyPickerMed, setQtyPickerMed] = useState<Medicine | null>(null);
  const [qtyPickerValue, setQtyPickerValue] = useState<number>(1);
  const qtyPickerInputRef = useRef<HTMLInputElement>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);

  // Auto focus medicine name search on mount
  useEffect(() => {
    searchInputRef.current?.focus();
  }, []);

  // Auto focus & select quantity input when Quantity Picker Modal opens
  useEffect(() => {
    if (qtyPickerMed) {
      setTimeout(() => {
        qtyPickerInputRef.current?.focus();
        qtyPickerInputRef.current?.select();
      }, 30);
    }
  }, [qtyPickerMed]);

  // Listen for customer initiated from Dashboard "+ نیا کسٹمر اور فوری بل"
  useEffect(() => {
    if (selectedCustomerForPOS) {
      setSelectedCustomer(selectedCustomerForPOS);
      setFeedbackMsg({
        text: language === 'ur'
          ? `گاہک "${selectedCustomerForPOS.name}" کا بل تیار ہے۔ اب دوا کا نام لکھیں یا کارڈ پر کلک کریں!`
          : `Billing session active for "${selectedCustomerForPOS.name}". Type medicine name or pick!`,
        type: 'success'
      });
      setSelectedCustomerForPOS(null);
      searchInputRef.current?.focus();
    }
  }, [selectedCustomerForPOS, language, setSelectedCustomerForPOS]);

  // Filter medicines purely by Name, Generic Formula, and Company
  const filteredMedicines = medicines.filter(m => {
    const matchesCategory = selectedCategory === 'all' || m.category === selectedCategory;
    const term = searchTerm.toLowerCase().trim();
    if (!term) return matchesCategory;

    const matchesName = m.name.toLowerCase().includes(term);
    const matchesGeneric = m.genericName.toLowerCase().includes(term);
    const matchesCompany = m.company.toLowerCase().includes(term);

    return matchesCategory && (matchesName || matchesGeneric || matchesCompany);
  });

  // Open Quantity Picker popup so cashier can pick how many tablets/injections/units to give
  const openQtyPicker = (med: Medicine) => {
    if (med.expiryDate) {
      const exp = new Date(med.expiryDate);
      if (exp.getTime() < new Date().getTime()) {
        setFeedbackMsg({
          text: language === 'ur'
            ? `وارننگ: ${med.name} ایکسپائر ہو چکی ہے! سسٹم نے اس کی فروخت بلاک کر دی۔`
            : `Warning: ${med.name} is expired! Sale blocked.`,
          type: 'error'
        });
        setTimeout(() => setFeedbackMsg(null), 3500);
        return;
      }
    }

    if (med.stockQty <= 0) {
      setFeedbackMsg({
        text: language === 'ur'
          ? `${med.name} کا اسٹاک ختم ہو چکا ہے!`
          : `${med.name} is out of stock!`,
        type: 'error'
      });
      setTimeout(() => setFeedbackMsg(null), 2500);
      return;
    }

    const existing = cartItems.find(item => item.medicineId === med.id);
    setQtyPickerMed(med);
    setQtyPickerValue(existing ? existing.qty : 1);
  };

  // Set exact quantity in cart (or increment by qtyToAdd)
  const addToCart = (med: Medicine, qtyToAdd = 1, setExact = false) => {
    if (med.expiryDate) {
      const exp = new Date(med.expiryDate);
      if (exp.getTime() < new Date().getTime()) {
        setFeedbackMsg({
          text: language === 'ur'
            ? `وارننگ: ${med.name} ایکسپائر ہو چکی ہے! سسٹم نے اس کی فروخت بلاک کر دی۔`
            : `Warning: ${med.name} is expired! Sale blocked.`,
          type: 'error'
        });
        setTimeout(() => setFeedbackMsg(null), 3500);
        return;
      }
    }

    const existing = cartItems.find(item => item.medicineId === med.id);
    const targetQty = setExact ? qtyToAdd : (existing ? existing.qty : 0) + qtyToAdd;

    if (targetQty <= 0) {
      if (existing) removeItem(med.id);
      return;
    }

    if (targetQty > med.stockQty) {
      setFeedbackMsg({
        text: language === 'ur'
          ? `${med.name} کا اسٹاک ناکافی ہے! دستیاب مقدار صرف ${med.stockQty} ہے۔`
          : `Insufficient stock for ${med.name}! Available: ${med.stockQty}.`,
        type: 'error'
      });
      setTimeout(() => setFeedbackMsg(null), 3000);
      return;
    }

    if (existing) {
      setCartItems(prev =>
        prev.map(item => {
          if (item.medicineId === med.id) {
            const itemDiscount = item.unitPrice * (item.discountPercent / 100);
            const newTotal = (item.unitPrice - itemDiscount) * targetQty;
            return { ...item, qty: targetQty, total: Math.round(newTotal) };
          }
          return item;
        })
      );
    } else {
      const itemDiscount = med.salePrice * (med.discountPercent / 100);
      const newItem: SaleItem = {
        medicineId: med.id,
        medicineName: med.name,
        genericName: med.genericName,
        batchNumber: med.batchNumber,
        unitPrice: med.salePrice,
        costPrice: med.purchasePrice,
        qty: targetQty,
        discountPercent: med.discountPercent,
        total: Math.round((med.salePrice - itemDiscount) * targetQty)
      };
      setCartItems(prev => [...prev, newItem]);
    }

    setFeedbackMsg({
      text: `${med.name} × ${targetQty}`,
      type: 'success'
    });
    setTimeout(() => setFeedbackMsg(null), 1600);
  };

  // Submit from Quantity Picker Modal
  const handleConfirmQtyPicker = (e?: React.FormEvent, overrideQty?: number) => {
    if (e) e.preventDefault();
    if (!qtyPickerMed) return;
    const finalQty = Math.max(1, Math.min(qtyPickerMed.stockQty, overrideQty ?? qtyPickerValue));
    addToCart(qtyPickerMed, finalQty, true);
    setQtyPickerMed(null);
    searchInputRef.current?.focus();
  };

  // Handle direct Enter key in Medicine Name search box
  const handleMedicineNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    const exactMatch = medicines.find(
      m => m.name.toLowerCase().trim() === searchTerm.toLowerCase().trim()
    );
    const targetMed = exactMatch || (filteredMedicines.length > 0 ? filteredMedicines[0] : null);

    if (targetMed) {
      openQtyPicker(targetMed);
      setSearchTerm('');
    } else {
      setFeedbackMsg({
        text: language === 'ur'
          ? `دوا "${searchTerm}" موجود نہیں ہے۔ براہ کرم درست نام لکھیں۔`
          : `No medicine found matching "${searchTerm}"`,
        type: 'error'
      });
      setTimeout(() => setFeedbackMsg(null), 2500);
    }
  };

  // Update item quantity
  const updateItemQty = (medicineId: string, newQty: number) => {
    if (newQty <= 0) {
      removeItem(medicineId);
      return;
    }

    const med = medicines.find(m => m.id === medicineId);
    if (med && newQty > med.stockQty) {
      setFeedbackMsg({
        text: language === 'ur'
          ? `زیادہ سے زیادہ دستیاب اسٹاک ${med.stockQty} ہے`
          : `Max available stock is ${med.stockQty}`,
        type: 'error'
      });
      setTimeout(() => setFeedbackMsg(null), 2500);
      return;
    }

    setCartItems(prev =>
      prev.map(item => {
        if (item.medicineId === medicineId) {
          const itemDiscount = (item.unitPrice * (item.discountPercent / 100));
          return {
            ...item,
            qty: newQty,
            total: Math.round((item.unitPrice - itemDiscount) * newQty)
          };
        }
        return item;
      })
    );
  };

  // Update item discount %
  const updateItemDiscount = (medicineId: string, discountPct: number) => {
    setCartItems(prev =>
      prev.map(item => {
        if (item.medicineId === medicineId) {
          const pct = Math.max(0, Math.min(100, discountPct));
          const itemDiscount = item.unitPrice * (pct / 100);
          return {
            ...item,
            discountPercent: pct,
            total: Math.round((item.unitPrice - itemDiscount) * item.qty)
          };
        }
        return item;
      })
    );
  };

  // Remove single item from cart
  const removeItem = (medicineId: string) => {
    setCartItems(prev => prev.filter(item => item.medicineId !== medicineId));
  };

  // Clear entire cart
  const clearCart = () => {
    setCartItems([]);
    setSelectedCustomer(null);
    setOverallDiscount(0);
    setAmountTendered(0);
    setNotes('');
  };

  // Hold current cart
  const holdCurrentCart = () => {
    if (cartItems.length === 0) return;
    const newHold = {
      id: `hold-${Date.now()}`,
      time: new Date().toLocaleTimeString(),
      items: [...cartItems],
      customer: selectedCustomer ? selectedCustomer.name : walkInName
    };
    setHeldCarts(prev => [newHold, ...prev]);
    clearCart();
    setFeedbackMsg({
      text: language === 'ur' ? 'بل کامیابی سے ہولڈ کر دیا گیا' : 'Cart held successfully',
      type: 'success'
    });
    setTimeout(() => setFeedbackMsg(null), 2000);
  };

  // Restore held cart
  const restoreHeldCart = (holdId: string) => {
    const match = heldCarts.find(h => h.id === holdId);
    if (match) {
      setCartItems(match.items);
      setHeldCarts(prev => prev.filter(h => h.id !== holdId));
      setFeedbackMsg({
        text: language === 'ur' ? 'ہولڈ بل بحال کر دیا گیا' : 'Held cart restored',
        type: 'success'
      });
      setTimeout(() => setFeedbackMsg(null), 2000);
    }
  };

  // Totals Calculation
  const subtotal = cartItems.reduce((sum, item) => sum + item.total, 0);
  const effectiveDiscount = Math.min(subtotal, Math.max(0, overallDiscount));
  const afterDiscount = subtotal - effectiveDiscount;
  const taxAmount = Math.round((afterDiscount * (taxPercent / 100)));
  const grandTotal = Math.round(afterDiscount + taxAmount);

  // Auto sync tendered if cash
  useEffect(() => {
    if (amountTendered === 0 || amountTendered < grandTotal) {
      setAmountTendered(grandTotal);
    }
  }, [grandTotal]);

  const changeReturn = Math.max(0, amountTendered - grandTotal);
  const balanceDue = Math.max(0, grandTotal - amountTendered);

  // Complete Sale (Standard)
  const handleCompleteSale = () => {
    if (cartItems.length === 0) {
      setFeedbackMsg({
        text: language === 'ur' ? 'کارٹ خالی ہے! پہلے دوا شامل کریں۔' : 'Cart is empty!',
        type: 'error'
      });
      return;
    }

    const customerName = selectedCustomer ? selectedCustomer.name : walkInName;
    const customerPhone = selectedCustomer ? selectedCustomer.phone : '';

    const newInvoice = createSale({
      customerName,
      customerId: selectedCustomer?.id,
      customerPhone,
      items: cartItems,
      subtotal,
      overallDiscount: effectiveDiscount,
      taxPercent,
      taxAmount,
      grandTotal,
      paidAmount: Math.min(amountTendered, grandTotal),
      balanceDue,
      paymentMethod,
      notes
    });

    clearCart();

    // Trigger thermal print immediately inside the user click gesture before opening modal
    if (autoPrintOnCheckout) {
      printReceiptDirectly(newInvoice, settings, settings.receiptThermalWidth || '80mm');
    }
    openReceiptModal(newInvoice);
  };

  // Instant 1-Click Cash & Print (F4)
  const handleQuickCashAndPrint = () => {
    if (cartItems.length === 0) {
      setFeedbackMsg({
        text: language === 'ur' ? 'کارٹ خالی ہے! پہلے دوائیں منتخب کریں' : 'Cart is empty! Select medicines first',
        type: 'error'
      });
      return;
    }

    const customerName = selectedCustomer ? selectedCustomer.name : walkInName;
    const customerPhone = selectedCustomer ? selectedCustomer.phone : '';

    const paidNow = amountTendered > 0 ? Math.min(amountTendered, grandTotal) : grandTotal;
    const dueNow = Math.max(0, grandTotal - paidNow);

    const newInvoice = createSale({
      customerName,
      customerId: selectedCustomer?.id,
      customerPhone,
      items: cartItems,
      subtotal,
      overallDiscount: effectiveDiscount,
      taxPercent,
      taxAmount,
      grandTotal,
      paidAmount: paidNow,
      balanceDue: dueNow,
      paymentMethod,
      notes: notes || 'فوری کیش بل (Quick Cash Bill)'
    });

    clearCart();
    // Fire thermal receipt directly to printer immediately inside click gesture
    printReceiptDirectly(newInvoice, settings, settings.receiptThermalWidth || '80mm');
    openReceiptModal(newInvoice);

    setFeedbackMsg({
      text: language === 'ur'
        ? `بل #${newInvoice.invoiceNo} مکمل ہو گیا اور پرنٹ پر بھیج دیا گیا!`
        : `Bill #${newInvoice.invoiceNo} completed & sent to printer!`,
      type: 'success'
    });
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  const handleQuickCustomerAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickCustName.trim()) {
      setQuickCustError(language === 'ur' ? 'گاہک کا نام درج کریں۔' : 'Please enter customer name.');
      return;
    }
    const created = registerCustomerAndStartBill({
      name: quickCustName.trim(),
      phone: quickCustPhone.trim() || '0300-0000000',
      address: quickCustAddress.trim() || (language === 'ur' ? 'لوکل کسٹمر' : 'Local'),
      outstandingBalance: Number(quickCustBalance) || 0,
      notes: ''
    });
    setSelectedCustomer(created);
    setQuickCustName('');
    setQuickCustPhone('');
    setQuickCustAddress('');
    setQuickCustBalance(0);
    setQuickCustError('');
    setIsPOSCustomerModalOpen(false);
  };

  // Keyboard shortcut listener: F4 for Quick Cash & Print, F2 for New Cart
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      const isInput = activeEl?.tagName === 'INPUT' || activeEl?.tagName === 'TEXTAREA';

      if (e.key === 'F4') {
        e.preventDefault();
        handleQuickCashAndPrint();
      } else if (e.key === 'F2' && !isInput) {
        e.preventDefault();
        clearCart();
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cartItems, grandTotal, selectedCustomer, walkInName, effectiveDiscount, taxPercent, taxAmount, notes, settings]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:h-[calc(100vh-110px)] min-h-0">
      {/* Left Area: Medicine Search & Quick Selector (7 cols) */}
      <div className="lg:col-span-7 flex flex-col min-h-[380px] lg:h-full lg:min-h-0 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        {/* Direct Medicine Name Search Topbar */}
        <div className="shrink-0 p-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-2">
          <form onSubmit={handleMedicineNameSubmit} className="relative">
            <Search className="w-5 h-5 text-emerald-600 dark:text-emerald-400 absolute left-3.5 rtl:left-auto rtl:right-3.5 top-1/2 -translate-y-1/2" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={
                language === 'ur'
                  ? '🔍 دوا کا نام لکھیں یا کارڈ پر کلک کر کے گولیوں کی تعداد منتخب کریں...'
                  : '🔍 Type medicine name or click card to choose tablet quantity...'
              }
              className="w-full pl-11 rtl:pl-4 rtl:pr-11 pr-10 py-2.5 text-xs sm:text-sm font-semibold rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500 shadow-xs"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  searchInputRef.current?.focus();
                }}
                className="absolute right-3.5 rtl:right-auto rtl:left-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </form>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            {['all', 'tablets', 'syrups', 'injections', 'capsules', 'drops', 'ointments', 'medical_supplies'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === cat
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                }`}
              >
                {cat === 'all'
                  ? t.all
                  : cat === 'tablets'
                  ? 'ٹیبلٹس / گولیاں'
                  : cat === 'syrups'
                  ? 'سیرپ'
                  : cat === 'injections'
                  ? 'انجیکشن'
                  : cat === 'capsules'
                  ? 'کیپسول'
                  : cat === 'drops'
                  ? 'قطرے'
                  : cat === 'ointments'
                  ? 'مرہم'
                  : 'طبی سامان'}
              </button>
            ))}
          </div>
        </div>

        {/* Feedback message banner */}
        {feedbackMsg && (
          <div
            className={`shrink-0 px-4 py-1.5 text-xs font-semibold flex items-center justify-between ${
              feedbackMsg.type === 'success'
                ? 'bg-emerald-600 text-white'
                : 'bg-rose-600 text-white'
            }`}
          >
            <span>{feedbackMsg.text}</span>
          </div>
        )}

        {/* Medicine Grid */}
        <div className="flex-1 min-h-0 overflow-y-auto p-3 grid grid-cols-2 sm:grid-cols-3 gap-2.5 auto-rows-max">
          {filteredMedicines.length === 0 ? (
            <div className="col-span-full py-12 text-center text-xs text-slate-400">
              {language === 'ur' ? 'کوئی دوا نہیں ملی۔ نیا نام لکھ کر تلاش کریں۔' : 'No medicine found.'}
            </div>
          ) : (
            filteredMedicines.map((med) => {
              const isLow = med.stockQty <= med.minStockLevel;
              const isOut = med.stockQty === 0;
              const inCartItem = cartItems.find(item => item.medicineId === med.id);

              return (
                <div
                  key={med.id}
                  onClick={() => !isOut && openQtyPicker(med)}
                  role="button"
                  tabIndex={isOut ? -1 : 0}
                  onKeyDown={(e) => {
                    if ((e.key === 'Enter' || e.key === ' ') && !isOut) {
                      e.preventDefault();
                      openQtyPicker(med);
                    }
                  }}
                  className={`relative p-3 rounded-xl border text-left rtl:text-right flex flex-col justify-between transition-all group select-none ${
                    isOut
                      ? 'opacity-40 bg-slate-50 dark:bg-slate-800/40 border-slate-200 cursor-not-allowed'
                      : inCartItem
                      ? 'cursor-pointer bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-500 ring-1 ring-emerald-500/40 shadow-xs'
                      : 'cursor-pointer bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700/80 hover:border-emerald-500 dark:hover:border-emerald-400 hover:shadow-xs active:scale-[0.99]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-1.5">
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1 group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
                        {med.name}
                      </h4>
                      {!isOut && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            addToCart(med, 1, false);
                          }}
                          title={language === 'ur' ? 'فوری +1 شامل کریں' : 'Quick +1'}
                          className="px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/70 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white text-[10px] font-mono font-bold transition-colors shrink-0"
                        >
                          +1
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                      {med.genericName} · <span className="font-mono text-[10px]">{med.unit}</span>
                    </p>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 line-clamp-1">
                      {med.company}
                    </p>
                  </div>

                  <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between gap-1">
                    <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(med.salePrice, language)}
                    </span>
                    <div className="flex items-center gap-1">
                      {inCartItem && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-600 text-white font-mono">
                          {language === 'ur' ? `بل: ${inCartItem.qty}` : `In Bill: ${inCartItem.qty}`}
                        </span>
                      )}
                      <span
                        className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                          isOut
                            ? 'bg-rose-100 text-rose-700'
                            : isLow
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {isOut ? t.outOfStock : `${med.stockQty} ${language === 'ur' ? 'باقی' : 'left'}`}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right Area: Bill Cart & Payment Processing (5 cols) */}
      <div className="lg:col-span-5 flex flex-col lg:h-full lg:min-h-0 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        {/* Cart Header */}
        <div className="p-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Receipt className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                {t.cartItems} ({cartItems.reduce((a, b) => a + b.qty, 0)})
              </h3>
            </div>
            <div className="flex items-center gap-2">
              {cartItems.length > 0 && (
                <button
                  onClick={holdCurrentCart}
                  title={t.holdBill}
                  className="flex items-center gap-1 text-[11px] font-medium text-amber-700 dark:text-amber-400 hover:underline"
                >
                  <PauseCircle className="w-3.5 h-3.5" />
                  <span>{t.holdBill}</span>
                </button>
              )}
              {cartItems.length > 0 && (
                <button
                  onClick={clearCart}
                  title={t.cancelBill}
                  className="flex items-center gap-1 text-[11px] font-medium text-rose-600 hover:underline"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t.reset}</span>
                </button>
              )}
            </div>
          </div>

          {/* Customer Selection row with Quick Customer Add */}
          <div className="mt-2.5 flex items-center gap-2">
            <User className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={selectedCustomer ? selectedCustomer.id : 'walk_in'}
              onChange={(e) => {
                if (e.target.value === 'walk_in') {
                  setSelectedCustomer(null);
                } else {
                  const c = customers.find(item => item.id === e.target.value);
                  setSelectedCustomer(c || null);
                }
              }}
              className="flex-1 py-1 px-2 text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:ring-1 focus:ring-emerald-500"
            >
              <option value="walk_in">{walkInName}</option>
              {customers.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name} {c.outstandingBalance > 0 ? `(بقایا: ${c.outstandingBalance} روپے)` : ''}
                </option>
              ))}
            </select>
            {!selectedCustomer && (
              <input
                type="text"
                placeholder={language === 'ur' ? 'گاہک کا نام (اختیاری)' : 'Customer Name'}
                value={walkInName}
                onChange={(e) => setWalkInName(e.target.value)}
                className="w-24 py-1 px-2 text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
              />
            )}
            <button
              type="button"
              onClick={() => {
                setIsPOSCustomerModalOpen(true);
                setQuickCustError('');
              }}
              title={language === 'ur' ? 'نیا گاہک شامل کریں' : 'Add New Customer'}
              className="flex items-center gap-1 px-2 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 rounded-md hover:bg-emerald-100 dark:hover:bg-emerald-900 transition-colors shrink-0 shadow-2xs"
            >
              <UserPlus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>{language === 'ur' ? '+ نیا' : '+ New'}</span>
            </button>
          </div>

          {/* Held Carts Bar if any */}
          {heldCarts.length > 0 && (
            <div className="mt-2 flex items-center gap-1.5 overflow-x-auto text-[11px]">
              <span className="text-slate-400">{language === 'ur' ? 'ہولڈ بل:' : 'Held:'}</span>
              {heldCarts.map(h => (
                <button
                  key={h.id}
                  onClick={() => restoreHeldCart(h.id)}
                  className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-200 hover:bg-amber-200 flex items-center gap-1"
                >
                  <PlayCircle className="w-3 h-3" />
                  <span>{h.customer} ({h.items.length})</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Cart Item List */}
        <div className="flex-1 min-h-[120px] max-h-[300px] lg:max-h-none overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 p-2">
          {cartItems.length === 0 ? (
            <div className="h-full min-h-[110px] flex flex-col items-center justify-center p-4 text-center text-slate-400">
              <Receipt className="w-8 h-8 stroke-1 text-slate-300 dark:text-slate-600 mb-1.5" />
              <p className="text-xs font-medium">{t.cartEmpty}</p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {language === 'ur'
                  ? 'کسی بھی دوا پر کلک کریں اور گولیوں/مقدار کی تعداد منتخب کریں'
                  : 'Click any medicine to pick tablet/unit quantity'}
              </p>
            </div>
          ) : (
            cartItems.map((item) => {
              const medObj = medicines.find(m => m.id === item.medicineId);
              return (
                <div key={item.medicineId} className="p-2 text-xs flex items-center justify-between gap-2 hover:bg-slate-50/60 dark:hover:bg-slate-800/40 rounded-lg">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-1.5">
                      <button
                        type="button"
                        onClick={() => medObj && openQtyPicker(medObj)}
                        className="font-semibold text-slate-900 dark:text-white truncate hover:text-emerald-600 text-left rtl:text-right"
                      >
                        {item.medicineName}
                      </button>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-500">
                      <span className="font-mono">
                        {formatCurrency(item.unitPrice, language)}
                      </span>
                      {medObj && (
                        <button
                          type="button"
                          onClick={() => openQtyPicker(medObj)}
                          className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold hover:underline"
                        >
                          {language === 'ur' ? 'تعداد بدلیں' : 'Edit Qty'}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Qty controller */}
                  <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-md bg-white dark:bg-slate-900 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateItemQty(item.medicineId, item.qty - 1)}
                      className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-l"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <input
                      type="number"
                      min="1"
                      value={item.qty}
                      onChange={(e) => updateItemQty(item.medicineId, parseInt(e.target.value) || 0)}
                      className="w-11 text-center text-xs font-mono font-bold text-slate-900 dark:text-slate-100 bg-transparent focus:outline-hidden"
                    />
                    <button
                      type="button"
                      onClick={() => updateItemQty(item.medicineId, item.qty + 1)}
                      className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-r"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  {/* Item subtotal & delete */}
                  <div className="text-right rtl:text-left min-w-[68px] shrink-0">
                    <p className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                      {formatCurrency(item.total, language)}
                    </p>
                    <button
                      type="button"
                      onClick={() => removeItem(item.medicineId)}
                      className="text-[10px] text-rose-500 hover:underline inline-block mt-0.5"
                    >
                      {t.delete}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Cart Calculation & Payment Checkout Area (ALWAYS VISIBLE & UNCLIPPED) */}
        <div className="shrink-0 p-3 border-t-2 border-emerald-500/30 bg-slate-50/95 dark:bg-slate-800/80 space-y-2 max-h-[62%] overflow-y-auto">
          {/* Subtotal, Discount & Grand Total */}
          <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs items-center">
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <span>{t.subtotal}:</span>
              <span className="font-mono font-semibold tabular-nums">{formatCurrency(subtotal, language)}</span>
            </div>

            <div className="flex items-center justify-between gap-1 text-slate-600 dark:text-slate-300">
              <span>{t.discount}:</span>
              <input
                type="number"
                min="0"
                value={overallDiscount || ''}
                placeholder="0"
                onChange={(e) => setOverallDiscount(parseFloat(e.target.value) || 0)}
                className="w-16 px-1.5 py-0.5 text-right rtl:text-left font-mono rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>

            {taxPercent > 0 && (
              <div className="col-span-2 flex justify-between text-slate-600 dark:text-slate-300">
                <span>ٹیکس ({taxPercent}%):</span>
                <span className="font-mono font-semibold tabular-nums">{formatCurrency(taxAmount, language)}</span>
              </div>
            )}

            {/* Grand Total Highlight */}
            <div className="col-span-2 pt-1.5 border-t border-slate-200 dark:border-slate-700 flex justify-between items-baseline">
              <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                {language === 'ur' ? 'کل قابلِ ادا رقم:' : `${t.total}:`}
              </span>
              <span className="text-lg font-black font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">
                {formatCurrency(grandTotal, language)}
              </span>
            </div>
          </div>

          {/* Payment Methods */}
          <div className="grid grid-cols-5 gap-1 text-[11px]">
            {(['cash', 'easypaisa', 'jazzcash', 'bank', 'card'] as PaymentMethod[]).map(mode => (
              <button
                key={mode}
                type="button"
                onClick={() => setPaymentMethod(mode)}
                className={`py-1 px-1 rounded-md capitalize font-semibold text-center truncate transition-colors ${
                  paymentMethod === mode
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                }`}
              >
                {mode === 'cash' ? 'نقد' : mode === 'easypaisa' ? 'ایزی پیسہ' : mode === 'jazzcash' ? 'جاز کیش' : mode === 'bank' ? 'بینک' : 'کارڈ'}
              </button>
            ))}
          </div>

          {/* Amount Tendered (پیسے لیں) & Return Change / Khata Calculator */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <div className="flex items-center justify-between mb-0.5">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
                  {language === 'ur' ? 'وصول رقم (پیسے لیں):' : t.amountTendered}
                </label>
                {grandTotal > 0 && (
                  <button
                    type="button"
                    onClick={() => setAmountTendered(grandTotal)}
                    className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                  >
                    {language === 'ur' ? 'پوری رقم' : 'Exact'}
                  </button>
                )}
              </div>
              <input
                type="number"
                min="0"
                value={amountTendered}
                onChange={(e) => setAmountTendered(parseFloat(e.target.value) || 0)}
                className="w-full px-2.5 py-1.5 font-mono font-bold text-sm rounded-lg border-2 border-emerald-500/40 focus:border-emerald-500 focus:outline-hidden bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-700 dark:text-slate-200 block mb-0.5">
                {balanceDue > 0
                  ? (language === 'ur' ? 'بقایا ادھار (کھاتہ):' : 'Balance Due (Khata):')
                  : (language === 'ur' ? 'واپسی بقایا (Change):' : t.changeReturn)}
              </label>
              <div
                className={`px-2.5 py-1.5 font-mono font-bold text-sm rounded-lg border text-center tabular-nums ${
                  balanceDue > 0
                    ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-400'
                    : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-400'
                }`}
              >
                {balanceDue > 0 ? formatCurrency(balanceDue, language) : formatCurrency(changeReturn, language)}
              </div>
            </div>
          </div>

          {/* Quick Cash Note Buttons */}
          {grandTotal > 0 && (
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
              {[grandTotal, 100, 500, 1000, 5000].map((amt, i) => (
                <button
                  key={`${amt}-${i}`}
                  type="button"
                  onClick={() => setAmountTendered(amt)}
                  className="px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[10px] font-mono font-bold text-slate-700 dark:text-slate-300 hover:border-emerald-500 hover:text-emerald-600 shrink-0"
                >
                  {i === 0 ? (language === 'ur' ? `پورا ${amt}` : `Exact ${amt}`) : `Rs.${amt}`}
                </button>
              ))}
            </div>
          )}

          {/* Auto Print Setting Toggle */}
          <div className="flex items-center justify-between px-1 text-[11px] text-slate-600 dark:text-slate-400">
            <label className="flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={autoPrintOnCheckout}
                onChange={(e) => toggleAutoPrint(e.target.checked)}
                className="w-3.5 h-3.5 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300 dark:border-slate-700"
              />
              <span className="flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-200">
                <Printer className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>
                  {language === 'ur' ? 'بل بنتے ہی فوراً پرنٹ نکلے (Auto-Print)' : 'Instant Print on Checkout'}
                </span>
              </span>
            </label>
            <span className="text-[10px] font-mono text-slate-400">80mm / 58mm</span>
          </div>

          {/* Primary Action Buttons: Always Visible */}
          <div className="grid grid-cols-1 gap-1.5 pt-0.5">
            <button
              type="button"
              disabled={cartItems.length === 0}
              onClick={handleQuickCashAndPrint}
              title={language === 'ur' ? 'پیسے وصول کریں، بل مکمل کریں اور فوراً پرنٹ نکالیں (F4)' : 'Collect Payment, Complete Bill & Print Now (F4)'}
              className={`w-full py-2.5 px-3 rounded-xl text-xs font-extrabold text-white flex items-center justify-between shadow-md transition-all active:scale-[0.98] ${
                cartItems.length === 0
                  ? 'bg-slate-300 dark:bg-slate-700 text-slate-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-500 ring-2 ring-emerald-400/50 shadow-emerald-600/25'
              }`}
            >
              <div className="flex items-center gap-2">
                <div className="p-1 rounded-md bg-white/20 text-white">
                  <Banknote className="w-4 h-4" />
                </div>
                <span className="tracking-tight">
                  {language === 'ur' ? '⚡ پیسے لیں، بل مکمل کریں اور پرنٹ نکالیں' : '⚡ Take Payment, Complete & Print'}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-mono tabular-nums text-xs font-black">
                  {formatCurrency(grandTotal, language)}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-black/25 text-[10px] font-mono font-bold">
                  F4
                </span>
              </div>
            </button>

            <button
              type="button"
              disabled={cartItems.length === 0}
              onClick={handleCompleteSale}
              className={`w-full py-1.5 px-3 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] ${
                cartItems.length === 0
                  ? 'bg-slate-100 dark:bg-slate-800/40 text-slate-400 cursor-not-allowed border border-slate-200 dark:border-slate-800'
                  : 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>
                {language === 'ur' ? 'بل محفوظ کریں / رسید دیکھیں (پرنٹ آپشن سمیت)' : 'Save Bill & View Receipt'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* POS Quick Customer Modal */}
      {isPOSCustomerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {language === 'ur' ? 'نیا گاہک درج کریں' : 'Register New Customer'}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {language === 'ur' ? 'گاہک فوری طور پر بل سے منسلک ہو جائے گا' : 'Directly attaches to active bill'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsPOSCustomerModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleQuickCustomerAdd} className="p-4 space-y-3.5">
              {quickCustError && (
                <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 text-xs text-rose-700 dark:text-rose-300">
                  {quickCustError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {language === 'ur' ? 'گاہک کا نام *' : 'Customer Name *'}
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={quickCustName}
                  onChange={(e) => setQuickCustName(e.target.value)}
                  placeholder={language === 'ur' ? 'مثلاً: عبداللہ خان' : 'e.g. Abdullah Khan'}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {language === 'ur' ? 'موبائل نمبر' : 'Phone'}
                  </label>
                  <input
                    type="text"
                    value={quickCustPhone}
                    onChange={(e) => setQuickCustPhone(e.target.value)}
                    placeholder="0300-1234567"
                    className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {language === 'ur' ? 'سابقہ ادھار (PKR)' : 'Initial Balance'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={quickCustBalance || ''}
                    onChange={(e) => setQuickCustBalance(Math.max(0, Number(e.target.value)))}
                    placeholder="0"
                    className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {language === 'ur' ? 'پتہ / علاقہ' : 'Address'}
                </label>
                <input
                  type="text"
                  value={quickCustAddress}
                  onChange={(e) => setQuickCustAddress(e.target.value)}
                  placeholder={language === 'ur' ? 'محلہ، گلی نمبر' : 'Area, street'}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsPOSCustomerModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm"
                >
                  {language === 'ur' ? 'منسلک کریں اور بل جاری رکھیں' : 'Attach & Continue Bill'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Tablet / Medicine Quantity Picker Modal */}
      {qtyPickerMed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/30 flex items-center justify-between">
              <div className="min-w-0">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                  {qtyPickerMed.name}
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {qtyPickerMed.genericName} · <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300">{formatCurrency(qtyPickerMed.salePrice, language)}</span> / {qtyPickerMed.unit}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQtyPickerMed(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-800 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={(e) => handleConfirmQtyPicker(e)} className="p-4 space-y-4">
              <div className="flex items-center justify-between text-xs bg-slate-50 dark:bg-slate-800/60 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {language === 'ur' ? 'دستیاب اسٹاک:' : 'Available Stock:'}
                </span>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  {qtyPickerMed.stockQty} {qtyPickerMed.unit}
                </span>
              </div>

              {/* Quantity Stepper & Direct Number Box */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-2 text-center">
                  {language === 'ur'
                    ? `کتنی گولیاں / ${qtyPickerMed.unit} دینی ہیں؟ (تعداد درج یا منتخب کریں)`
                    : `How many ${qtyPickerMed.unit}(s) to give?`}
                </label>

                <div className="flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setQtyPickerValue(v => Math.max(1, v - 1))}
                    className="w-11 h-11 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 flex items-center justify-center text-slate-700 dark:text-slate-200"
                  >
                    <Minus className="w-5 h-5" />
                  </button>

                  <input
                    ref={qtyPickerInputRef}
                    type="number"
                    min="1"
                    max={qtyPickerMed.stockQty}
                    value={qtyPickerValue}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      setQtyPickerValue(isNaN(val) ? 1 : Math.max(1, Math.min(qtyPickerMed.stockQty, val)));
                    }}
                    className="w-28 py-2.5 text-center text-2xl font-mono font-black rounded-xl border-2 border-emerald-500 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden"
                  />

                  <button
                    type="button"
                    onClick={() => setQtyPickerValue(v => Math.min(qtyPickerMed.stockQty, v + 1))}
                    className="w-11 h-11 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 flex items-center justify-center text-slate-700 dark:text-slate-200"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Quick Tablet/Unit Preset Chips */}
              <div>
                <p className="text-[11px] font-semibold text-slate-500 mb-1.5 text-center">
                  {language === 'ur' ? 'فوری تعداد منتخب کریں (1 کلک پر شامل کریں یا منتخب کریں):' : 'Quick Tablet / Unit Presets:'}
                </p>
                <div className="grid grid-cols-5 gap-1.5">
                  {[1, 2, 3, 4, 5, 6, 10, 12, 15, 20, 30].map((preset) => {
                    const disabled = preset > qtyPickerMed.stockQty;
                    const active = qtyPickerValue === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        disabled={disabled}
                        onClick={() => setQtyPickerValue(preset)}
                        onDoubleClick={() => !disabled && handleConfirmQtyPicker(undefined, preset)}
                        className={`py-2 rounded-lg text-xs font-mono font-bold transition-all ${
                          disabled
                            ? 'opacity-30 bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                            : active
                            ? 'bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-400/50'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 hover:text-emerald-700'
                        }`}
                      >
                        {preset}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Total Calculation Preview & Confirm */}
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between text-xs px-1">
                  <span className="text-slate-500 font-medium">
                    {language === 'ur' ? 'اس دوا کی کل قیمت:' : 'Line Total:'}
                  </span>
                  <span className="text-base font-mono font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {formatCurrency(
                      Math.round(
                        (qtyPickerMed.salePrice - qtyPickerMed.salePrice * (qtyPickerMed.discountPercent / 100)) *
                          qtyPickerValue
                      ),
                      language
                    )}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setQtyPickerMed(null)}
                    className="px-4 py-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl"
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 px-4 text-xs font-extrabold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-md flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {language === 'ur'
                        ? `${qtyPickerValue} ${qtyPickerMed.unit} بل میں شامل کریں (Enter)`
                        : `Add ${qtyPickerValue} to Bill (Enter)`}
                    </span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
