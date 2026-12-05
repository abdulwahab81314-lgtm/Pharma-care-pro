/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Medicine,
  Customer,
  Supplier,
  SaleInvoice,
  PurchaseRecord,
  Expense,
  StoreSettings,
  UserAccount,
  AuditLog
} from '../types/pharmacy';

export const initialSettings: StoreSettings = {
  storeNameUrdu: 'الشفا میڈیکل اسٹور اینڈ فارمیسی',
  storeNameEnglish: 'Al-Shifa Medical Store & Pharmacy',
  taglineUrdu: 'معیاری ادویات، قابل اعتماد فارمیسی سروسز',
  taglineEnglish: 'Quality Medicines & Professional Pharmacy Care',
  addressUrdu: 'دکان نمبر 14، نزد سول ہسپتال، مین بازار، لاہور',
  addressEnglish: 'Shop #14, Near Civil Hospital, Main Commercial Market, Lahore',
  phone: '0300-8451234',
  secondaryPhone: '042-35891230',
  drugLicenseNo: 'DL-LHR-2024-8841',
  ntnNo: '5812944-7',
  taxRatePercent: 0,
  currencySymbol: 'روپے',
  receiptThermalWidth: '80mm',
  defaultLanguage: 'ur',
  footerNoteUrdu: 'خریدی گئی دوا 7 یوم کے اندر بل کے ہمراہ تبدیل کی جا سکتی ہے۔ فریج والی ادویات واپس نہیں ہوں گی۔',
  footerNoteEnglish: 'Items can be exchanged within 7 days with original bill. Refrigerated medicines cannot be returned.',
  logoUrl: '/src/assets/images/pharmacy_app_logo_3d_1794329426618.jpg',
  branchName: 'مین برانچ (Main Branch)',
};

export const initialUsers: UserAccount[] = [
  {
    id: 'user-1',
    name: 'ڈاکٹر عبداللہ خان (Chief Pharmacist)',
    role: 'admin',
    username: 'admin',
    phone: '0300-8451234',
    pin: '1234'
  },
  {
    id: 'user-2',
    name: 'عثمان علی (Store Manager)',
    role: 'manager',
    username: 'manager',
    phone: '0321-9876543',
    pin: '2222'
  },
  {
    id: 'user-3',
    name: 'محمد زبیر (Counter Salesman)',
    role: 'salesman',
    username: 'salesman',
    phone: '0345-4433221',
    pin: '3333'
  }
];

export const initialMedicines: Medicine[] = [
  {
    id: 'med-01',
    name: 'پیناڈول 500 ملی گرام (Panadol)',
    genericName: 'Paracetamol',
    company: 'GSK Pakistan',
    category: 'tablets',
    barcode: '89640001001',
    batchNumber: 'PND-992',
    purchasePrice: 28,
    salePrice: 35,
    discountPercent: 0,
    stockQty: 240,
    minStockLevel: 50,
    unit: 'strip',
    expiryDate: '2028-06-30',
    shelfLocation: 'A-01',
    isPrescriptionOnly: false,
    notes: 'بخار اور درد کے لیے عام دوا'
  },
  {
    id: 'med-02',
    name: 'اوگمنٹن 625 ملی گرام (Augmentin)',
    genericName: 'Amoxicillin + Clavulanic Acid',
    company: 'GSK Pakistan',
    category: 'tablets',
    barcode: '89640001002',
    batchNumber: 'AUG-411',
    purchasePrice: 285,
    salePrice: 340,
    discountPercent: 5,
    stockQty: 32,
    minStockLevel: 15,
    unit: 'box',
    expiryDate: '2027-11-20',
    shelfLocation: 'A-04',
    isPrescriptionOnly: true,
    notes: 'اینٹی بائیوٹک (ڈاکٹر کے نسخے پر دیں)'
  },
  {
    id: 'med-03',
    name: 'رائزک 20 ملی گرام (Risek 20mg)',
    genericName: 'Omeprazole',
    company: 'Getz Pharma',
    category: 'capsules',
    barcode: '89640001003',
    batchNumber: 'RSK-810',
    purchasePrice: 260,
    salePrice: 310,
    discountPercent: 3,
    stockQty: 8, // Low stock trigger
    minStockLevel: 20,
    unit: 'box',
    expiryDate: '2027-08-15',
    shelfLocation: 'B-02',
    isPrescriptionOnly: false,
    notes: 'معدے کی تیزابیت اور جلن کے لیے'
  },
  {
    id: 'med-04',
    name: 'بروفین 400 ملی گرام (Brufen 400mg)',
    genericName: 'Ibuprofen',
    company: 'Abbott Laboratories',
    category: 'tablets',
    barcode: '89640001004',
    batchNumber: 'BRF-205',
    purchasePrice: 42,
    salePrice: 52,
    discountPercent: 0,
    stockQty: 110,
    minStockLevel: 30,
    unit: 'strip',
    expiryDate: '2027-05-10',
    shelfLocation: 'A-02',
    isPrescriptionOnly: false,
    notes: 'درد اور سوزش دور کرنے والی گولی'
  },
  {
    id: 'med-05',
    name: 'فلیجل 400 ملی گرام (Flagyl 400mg)',
    genericName: 'Metronidazole',
    company: 'Sanofi Pakistan',
    category: 'tablets',
    barcode: '89640001005',
    batchNumber: 'FLG-118',
    purchasePrice: 38,
    salePrice: 48,
    discountPercent: 0,
    stockQty: 15,
    minStockLevel: 25, // Low stock trigger
    unit: 'strip',
    expiryDate: '2026-12-05', // Expiring in <30 days
    shelfLocation: 'A-03',
    isPrescriptionOnly: true,
    notes: 'پیٹ کی انفیکشن اور مروڑ'
  },
  {
    id: 'med-06',
    name: 'ایرینیک فورٹ (Arinac Forte)',
    genericName: 'Ibuprofen + Pseudoephedrine',
    company: 'Abbott Laboratories',
    category: 'tablets',
    barcode: '89640001006',
    batchNumber: 'ARN-771',
    purchasePrice: 65,
    salePrice: 80,
    discountPercent: 0,
    stockQty: 95,
    minStockLevel: 20,
    unit: 'strip',
    expiryDate: '2027-09-30',
    shelfLocation: 'B-01',
    isPrescriptionOnly: false,
    notes: 'نزلہ، زکام، بند ناک اور سردرد'
  },
  {
    id: 'med-07',
    name: 'ڈسپرین (Disprin)',
    genericName: 'Aspirin Soluble',
    company: 'Reckitt Benckiser',
    category: 'tablets',
    barcode: '89640001007',
    batchNumber: 'DSP-304',
    purchasePrice: 20,
    salePrice: 26,
    discountPercent: 0,
    stockQty: 180,
    minStockLevel: 40,
    unit: 'strip',
    expiryDate: '2028-02-14',
    shelfLocation: 'A-05',
    isPrescriptionOnly: false,
    notes: 'فوری حل پذیر درد کش گولی'
  },
  {
    id: 'med-08',
    name: 'سوفٹن 10 ملی گرام (Softin 10mg)',
    genericName: 'Loratadine',
    company: 'Getz Pharma',
    category: 'tablets',
    barcode: '89640001008',
    batchNumber: 'SFT-621',
    purchasePrice: 160,
    salePrice: 195,
    discountPercent: 5,
    stockQty: 60,
    minStockLevel: 15,
    unit: 'box',
    expiryDate: '2027-03-25',
    shelfLocation: 'B-03',
    isPrescriptionOnly: false,
    notes: 'الرجی اور چھینکوں کے لیے نان ڈراؤزی گولی'
  },
  {
    id: 'med-09',
    name: 'گریوی نیٹ (Gravinate)',
    genericName: 'Dimenhydrinate',
    company: 'Searle Pakistan',
    category: 'tablets',
    barcode: '89640001009',
    batchNumber: 'GRV-409',
    purchasePrice: 32,
    salePrice: 40,
    discountPercent: 0,
    stockQty: 4, // Critical low stock
    minStockLevel: 20,
    unit: 'strip',
    expiryDate: '2026-11-28', // Expiring very soon!
    shelfLocation: 'B-04',
    isPrescriptionOnly: false,
    notes: 'الٹی، متلی اور سفر کی بے چینی'
  },
  {
    id: 'med-10',
    name: 'کیلپول شربت (Calpol Syrup 120mg/5ml)',
    genericName: 'Paracetamol Paediatric',
    company: 'GSK Pakistan',
    category: 'syrups',
    barcode: '89640001010',
    batchNumber: 'CLP-552',
    purchasePrice: 95,
    salePrice: 115,
    discountPercent: 0,
    stockQty: 55,
    minStockLevel: 20,
    unit: 'bottle',
    expiryDate: '2027-10-18',
    shelfLocation: 'C-01',
    isPrescriptionOnly: false,
    notes: 'بچوں کے بخار اور درد کا میٹھا سیرپ'
  },
  {
    id: 'med-11',
    name: 'ہائیڈرلین شربت (Hydryllin Syrup)',
    genericName: 'Aminophylline + Diphenhydramine',
    company: 'Searle Pakistan',
    category: 'syrups',
    barcode: '89640001011',
    batchNumber: 'HYD-883',
    purchasePrice: 110,
    salePrice: 135,
    discountPercent: 0,
    stockQty: 45,
    minStockLevel: 15,
    unit: 'bottle',
    expiryDate: '2027-01-15', // Expiring in ~65 days
    shelfLocation: 'C-02',
    isPrescriptionOnly: false,
    notes: 'کھانسی، سینے کی جکڑن اور بلغم کا سیرپ'
  },
  {
    id: 'med-12',
    name: 'پولی فیکس پلس مرہم (Polyfax Plus)',
    genericName: 'Polymyxin B + Bacitracin + Lignocaine',
    company: 'GSK Pakistan',
    category: 'ointments',
    barcode: '89640001012',
    batchNumber: 'PFX-301',
    purchasePrice: 90,
    salePrice: 110,
    discountPercent: 0,
    stockQty: 38,
    minStockLevel: 15,
    unit: 'tube',
    expiryDate: '2027-07-20',
    shelfLocation: 'D-01',
    isPrescriptionOnly: false,
    notes: 'زخم، کٹ اور جلنے کے لیے اینٹی بائیوٹک مرہم'
  },
  {
    id: 'med-13',
    name: 'وینٹولن انہیلر (Ventolin Inhaler 100mcg)',
    genericName: 'Salbutamol Inhaler',
    company: 'GSK Pakistan',
    category: 'inhalers',
    barcode: '89640001013',
    batchNumber: 'VNT-910',
    purchasePrice: 380,
    salePrice: 450,
    discountPercent: 0,
    stockQty: 18,
    minStockLevel: 10,
    unit: 'piece',
    expiryDate: '2027-12-31',
    shelfLocation: 'E-01',
    isPrescriptionOnly: true,
    notes: 'دمہ اور سانس کی تنگی کے مریضوں کے لیے'
  },
  {
    id: 'med-14',
    name: 'انسولین 70/30 مکس ٹارڈ (Insulin Mixtard)',
    genericName: 'Human Insulin 70/30',
    company: 'Novo Nordisk',
    category: 'injections',
    barcode: '89640001014',
    batchNumber: 'INS-009',
    purchasePrice: 920,
    salePrice: 1080,
    discountPercent: 2,
    stockQty: 12,
    minStockLevel: 8,
    unit: 'vial',
    expiryDate: '2027-04-30',
    shelfLocation: 'Fridge-01',
    isPrescriptionOnly: true,
    notes: 'فریج میں رکھیں (2 سے 8 ڈگری سینٹی گریڈ)'
  },
  {
    id: 'med-15',
    name: 'اوٹروین ڈراپس 0.1% (Otrivin Drops)',
    genericName: 'Xylometazoline HCl',
    company: 'GSK Pakistan',
    category: 'drops',
    barcode: '89640001015',
    batchNumber: 'OTR-422',
    purchasePrice: 85,
    salePrice: 105,
    discountPercent: 0,
    stockQty: 50,
    minStockLevel: 15,
    unit: 'bottle',
    expiryDate: '2027-06-15',
    shelfLocation: 'D-02',
    isPrescriptionOnly: false,
    notes: 'بند ناک کھولنے کے لیے ناک کے قطرے'
  },
  {
    id: 'med-16',
    name: 'سرجیکل فیس ماسک 3-پلائی (Surgical Mask Box)',
    genericName: 'Medical Face Masks 50 Pcs',
    company: 'Medisure Pakistan',
    category: 'medical_supplies',
    barcode: '89640001016',
    batchNumber: 'MSK-100',
    purchasePrice: 220,
    salePrice: 300,
    discountPercent: 0,
    stockQty: 40,
    minStockLevel: 10,
    unit: 'box',
    expiryDate: '2029-01-01',
    shelfLocation: 'Shelf-S1',
    isPrescriptionOnly: false,
    notes: '50 عدد ڈسپوزیبل سرجیکل ماسک ڈبہ'
  }
];

export const initialCustomers: Customer[] = [
  {
    id: 'cust-1',
    name: 'حاجی محمد رفیق صاحب',
    phone: '0300-4123890',
    address: 'مکان 24، سٹریٹ 3، شاہدرہ، لاہور',
    totalPurchases: 14500,
    outstandingBalance: 2450, // Khata credit
    createdDate: '2026-08-10',
    notes: 'شوگر کے مریض، باقاعدہ ماہانہ ادویات گاہک'
  },
  {
    id: 'cust-2',
    name: 'چوہدری خالد محمود',
    phone: '0321-7788990',
    address: 'مین بازار اقبال ٹاؤن، لاہور',
    totalPurchases: 28400,
    outstandingBalance: 4200,
    createdDate: '2026-07-15',
    notes: 'ہر 15 دن بعد بل ادا کرتے ہیں'
  },
  {
    id: 'cust-3',
    name: 'ڈاکٹر طارق شفیق کلینک',
    phone: '0333-5566778',
    address: 'نزد جناح ہسپتال لاہور',
    totalPurchases: 54000,
    outstandingBalance: 8500,
    createdDate: '2026-06-01',
    notes: 'کلینک کے لیے سرجیکل سامان اور انجیکشنز'
  },
  {
    id: 'cust-4',
    name: 'بیگم ثریا اختر',
    phone: '0345-1122334',
    address: 'گلبرگ 3، لاہور',
    totalPurchases: 9800,
    outstandingBalance: 0,
    createdDate: '2026-09-20',
    notes: 'نقد ادویات خریدار'
  }
];

export const initialSuppliers: Supplier[] = [
  {
    id: 'supp-1',
    name: 'جی ایس کے ڈسٹری بیوشن (GSK Distribution)',
    company: 'GlaxoSmithKline Pakistan Ltd',
    phone: '042-35800100',
    address: 'سائٹ ایریا کوٹ لکھپت، لاہور',
    totalPurchases: 185000,
    outstandingBalance: 24500, // Amount we owe
    createdDate: '2026-01-10',
    notes: 'پیناڈول، اگمنٹن اور دیگر ادویات کے آفیشل ڈسٹری بیوٹر'
  },
  {
    id: 'supp-2',
    name: 'گیٹز فارما ڈسٹری بیوٹرز',
    company: 'Getz Pharma (Pvt) Ltd',
    phone: '042-35911220',
    address: 'سندر انڈسٹریل اسٹیٹ، ملتان روڈ، لاہور',
    totalPurchases: 142000,
    outstandingBalance: 16800,
    createdDate: '2026-02-12',
    notes: 'رائزک، سوفٹن، نیبی کارڈ کی سپلائی'
  },
  {
    id: 'supp-3',
    name: 'ایبٹ لیبارٹریز ایجنسی',
    company: 'Abbott Laboratories Pakistan',
    phone: '042-37554411',
    address: 'فیروز پور روڈ انڈسٹریل ایریا، لاہور',
    totalPurchases: 96000,
    outstandingBalance: 11200,
    createdDate: '2026-03-05',
    notes: 'بروفین، ایرینیک اور سرجیکل شربت'
  },
  {
    id: 'supp-4',
    name: 'پریمیئر سرجیکل اینڈ میڈیکل ہول سیل',
    company: 'Premier Surgical Supplies',
    phone: '042-37351122',
    address: 'لوہاری میڈیسن مارکیٹ، لاہور',
    totalPurchases: 74000,
    outstandingBalance: 5500,
    createdDate: '2026-04-18',
    notes: 'سرجیکل ماسک، بی پی آپریٹس، ڈسپوزیبل وائلز'
  }
];

export const initialExpenses: Expense[] = [
  {
    id: 'exp-1',
    title: 'دکان کا ماہانہ کرایہ (نومبر)',
    category: 'rent',
    amount: 45000,
    date: '2026-11-01',
    paidBy: 'ڈاکٹر عبداللہ خان',
    notes: 'مالک مکان کو بذریعہ بینک ادا کیا گیا'
  },
  {
    id: 'exp-2',
    title: 'لیسکو بجلی کا بل (LESCO Bill)',
    category: 'electricity',
    amount: 14850,
    date: '2026-11-05',
    paidBy: 'عثمان علی',
    notes: 'آن لائن جاز کیش سے ادا کیا گیا'
  },
  {
    id: 'exp-3',
    title: 'کاؤنٹر ہیلپر کی تنخواہ (زبیر)',
    category: 'salaries',
    amount: 25000,
    date: '2026-11-03',
    paidBy: 'ڈاکٹر عبداللہ خان',
    notes: 'ماہانہ تنخواہ ادا کی گئی'
  },
  {
    id: 'exp-4',
    title: 'لوہاری مارکیٹ سے ادویات لانے کا کرایہ رکشہ',
    category: 'transport',
    amount: 1200,
    date: '2026-11-08',
    paidBy: 'عثمان علی',
    notes: 'نئی سپلائی وصولی پر کرایہ'
  },
  {
    id: 'exp-5',
    title: 'سٹور سٹاف کی روزانہ چائے و بسکٹ',
    category: 'tea_refreshment',
    amount: 850,
    date: '2026-11-10',
    paidBy: 'عثمان علی',
    notes: 'ہفتہ وار حساب'
  }
];

export const initialSales: SaleInvoice[] = [
  {
    id: 'inv-101',
    invoiceNo: 'INV-2026-101',
    date: '2026-11-10T10:15:00',
    customerId: 'cust-1',
    customerName: 'حاجی محمد رفیق صاحب',
    customerPhone: '0300-4123890',
    items: [
      {
        medicineId: 'med-01',
        medicineName: 'پیناڈول 500 ملی گرام (Panadol)',
        genericName: 'Paracetamol',
        batchNumber: 'PND-992',
        unitPrice: 35,
        costPrice: 28,
        qty: 4,
        discountPercent: 0,
        total: 140
      },
      {
        medicineId: 'med-03',
        medicineName: 'رائزک 20 ملی گرام (Risek 20mg)',
        genericName: 'Omeprazole',
        batchNumber: 'RSK-810',
        unitPrice: 310,
        costPrice: 260,
        qty: 1,
        discountPercent: 0,
        total: 310
      }
    ],
    subtotal: 450,
    overallDiscount: 0,
    taxPercent: 0,
    taxAmount: 0,
    grandTotal: 450,
    paidAmount: 450,
    balanceDue: 0,
    paymentMethod: 'cash',
    cashierName: 'محمد زبیر',
    status: 'completed',
    notes: 'نقد بل ادا ہوا'
  },
  {
    id: 'inv-102',
    invoiceNo: 'INV-2026-102',
    date: '2026-11-10T11:45:00',
    customerId: 'cust-2',
    customerName: 'چوہدری خالد محمود',
    customerPhone: '0321-7788990',
    items: [
      {
        medicineId: 'med-02',
        medicineName: 'اوگمنٹن 625 ملی گرام (Augmentin)',
        genericName: 'Amoxicillin + Clavulanic Acid',
        batchNumber: 'AUG-411',
        unitPrice: 340,
        costPrice: 285,
        qty: 2,
        discountPercent: 5,
        total: 646
      },
      {
        medicineId: 'med-06',
        medicineName: 'ایرینیک فورٹ (Arinac Forte)',
        genericName: 'Ibuprofen + Pseudoephedrine',
        batchNumber: 'ARN-771',
        unitPrice: 80,
        costPrice: 65,
        qty: 2,
        discountPercent: 0,
        total: 160
      }
    ],
    subtotal: 840,
    overallDiscount: 34,
    taxPercent: 0,
    taxAmount: 0,
    grandTotal: 806,
    paidAmount: 500,
    balanceDue: 306, // Added to khata
    paymentMethod: 'easypaisa',
    cashierName: 'عثمان علی',
    status: 'completed',
    notes: 'بقایا 306 روپے کھاتے میں درج ہوئے'
  },
  {
    id: 'inv-103',
    invoiceNo: 'INV-2026-103',
    date: '2026-11-09T16:20:00',
    customerName: 'عام گاہک (Walk-in)',
    items: [
      {
        medicineId: 'med-10',
        medicineName: 'کیلپول شربت (Calpol Syrup 120mg/5ml)',
        genericName: 'Paracetamol Paediatric',
        batchNumber: 'CLP-552',
        unitPrice: 115,
        costPrice: 95,
        qty: 1,
        discountPercent: 0,
        total: 115
      },
      {
        medicineId: 'med-12',
        medicineName: 'پولی فیکس پلس مرہم (Polyfax Plus)',
        genericName: 'Polymyxin B + Bacitracin + Lignocaine',
        batchNumber: 'PFX-301',
        unitPrice: 110,
        costPrice: 90,
        qty: 1,
        discountPercent: 0,
        total: 110
      }
    ],
    subtotal: 225,
    overallDiscount: 0,
    taxPercent: 0,
    taxAmount: 0,
    grandTotal: 225,
    paidAmount: 225,
    balanceDue: 0,
    paymentMethod: 'cash',
    cashierName: 'محمد زبیر',
    status: 'completed',
    notes: 'کاؤنٹر نقد بل'
  }
];

export const initialPurchases: PurchaseRecord[] = [
  {
    id: 'po-501',
    purchaseNo: 'PO-2026-501',
    supplierId: 'supp-1',
    supplierName: 'جی ایس کے ڈسٹری بیوشن (GSK Distribution)',
    supplierInvoiceNo: 'GSK-INV-99214',
    purchaseDate: '2026-11-02',
    items: [
      {
        medicineId: 'med-01',
        medicineName: 'پیناڈول 500 ملی گرام (Panadol)',
        batchNumber: 'PND-992',
        expiryDate: '2028-06-30',
        purchasePrice: 28,
        salePrice: 35,
        qty: 300,
        total: 8400
      },
      {
        medicineId: 'med-02',
        medicineName: 'اوگمنٹن 625 ملی گرام (Augmentin)',
        batchNumber: 'AUG-411',
        expiryDate: '2027-11-20',
        purchasePrice: 285,
        salePrice: 340,
        qty: 40,
        total: 11400
      }
    ],
    totalAmount: 19800,
    paidAmount: 15000,
    balanceDue: 4800,
    paymentMethod: 'bank',
    notes: 'چیک نمبر 48911 سے ادائیگی'
  },
  {
    id: 'po-502',
    purchaseNo: 'PO-2026-502',
    supplierId: 'supp-2',
    supplierName: 'گیٹز فارما ڈسٹری بیوٹرز',
    supplierInvoiceNo: 'GTZ-77120',
    purchaseDate: '2026-11-06',
    items: [
      {
        medicineId: 'med-03',
        medicineName: 'رائزک 20 ملی گرام (Risek 20mg)',
        batchNumber: 'RSK-810',
        expiryDate: '2027-08-15',
        purchasePrice: 260,
        salePrice: 310,
        qty: 30,
        total: 7800
      },
      {
        medicineId: 'med-08',
        medicineName: 'سوفٹن 10 ملی گرام (Softin 10mg)',
        batchNumber: 'SFT-621',
        expiryDate: '2027-03-25',
        purchasePrice: 160,
        salePrice: 195,
        qty: 50,
        total: 8000
      }
    ],
    totalAmount: 15800,
    paidAmount: 15800,
    balanceDue: 0,
    paymentMethod: 'bank',
    notes: 'مکمل ادا شدہ رسید'
  }
];

export const initialAuditLogs: AuditLog[] = [
  {
    id: 'log-1',
    timestamp: '2026-11-10T08:00:00',
    user: 'ڈاکٹر عبداللہ خان (Chief Pharmacist)',
    action: 'سسٹم لاگ اِن (Login)',
    details: 'نئے تجارتی سیشن کا آغاز ہوا'
  },
  {
    id: 'log-2',
    timestamp: '2026-11-10T10:15:00',
    user: 'محمد زبیر',
    action: 'سیلز بلنگ (Sale Invoice)',
    details: 'انوائس INV-2026-101 برائے حاجی محمد رفیق صاحب جاری کی گئی (450 روپے)'
  },
  {
    id: 'log-3',
    timestamp: '2026-11-10T11:45:00',
    user: 'عثمان علی',
    action: 'سیلز بلنگ (Sale Invoice)',
    details: 'انوائس INV-2026-102 برائے چوہدری خالد محمود جاری کی گئی (806 روپے)'
  }
];
