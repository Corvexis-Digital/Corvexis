// ============================================
// mARK Mock Orders Data
// ============================================

const now = new Date();
const day = 86400000;

export const orders = [
  {
    id: 'ORD-2024-001',
    retailerId: 'ret-001',
    supplierId: 'sup-003',
    supplierName: 'GaRankuwa Fresh Depot',
    transporterId: 'trans-001',
    transporterName: "Lucky's Bakkie Services",
    status: 'delivered',
    items: [
      { productId: 'prod-001', name: 'Albany Superior White Bread', quantity: 20, unitPrice: 14.50 },
      { productId: 'prod-030', name: 'Clover Fresh Milk 2L', quantity: 12, unitPrice: 28.00 },
      { productId: 'prod-033', name: 'Rainbow Chicken Eggs (6)', quantity: 10, unitPrice: 22.00 },
    ],
    totalAmount: 846.00,
    deliveryFee: 60.00,
    estimatedDelivery: new Date(now - 2 * day).toISOString(),
    actualDelivery: new Date(now - 2 * day + 3600000).toISOString(),
    createdAt: new Date(now - 2 * day - 7200000).toISOString(),
    paymentMethod: 'Cash',
    notes: 'Please deliver before 8am'
  },
  {
    id: 'ORD-2024-002',
    retailerId: 'ret-001',
    supplierId: 'sup-001',
    supplierName: 'Tshwane Cash & Carry',
    transporterId: 'trans-002',
    transporterName: 'Bongani Transport',
    status: 'in_transit',
    items: [
      { productId: 'prod-010', name: 'Coca-Cola 2L', quantity: 24, unitPrice: 16.50 },
      { productId: 'prod-011', name: 'Fanta Orange 2L', quantity: 12, unitPrice: 15.00 },
      { productId: 'prod-020', name: 'Simba Chips (All Gold Tomato) 125g', quantity: 30, unitPrice: 11.00 },
      { productId: 'prod-024', name: 'Bar One 55g', quantity: 48, unitPrice: 8.00 },
    ],
    totalAmount: 1260.00,
    deliveryFee: 50.00,
    estimatedDelivery: new Date(now + 3600000).toISOString(),
    actualDelivery: null,
    createdAt: new Date(now - 7200000).toISOString(),
    paymentMethod: 'EFT',
    notes: ''
  },
  {
    id: 'ORD-2024-003',
    retailerId: 'ret-001',
    supplierId: 'sup-002',
    supplierName: 'Mabopane Wholesale Hub',
    transporterId: null,
    transporterName: null,
    status: 'confirmed',
    items: [
      { productId: 'prod-002', name: 'Sasko Premium Maize Meal 2.5kg', quantity: 15, unitPrice: 29.90 },
      { productId: 'prod-006', name: 'Selati White Sugar 2.5kg', quantity: 10, unitPrice: 42.00 },
      { productId: 'prod-040', name: 'Sunlight Dishwashing Liquid 750ml', quantity: 8, unitPrice: 26.00 },
    ],
    totalAmount: 1076.50,
    deliveryFee: 75.00,
    estimatedDelivery: new Date(now + 2 * day).toISOString(),
    actualDelivery: null,
    createdAt: new Date(now - 3600000).toISOString(),
    paymentMethod: 'Cash',
    notes: 'Include receipt for EFT payment'
  },
  {
    id: 'ORD-2024-004',
    retailerId: 'ret-001',
    supplierId: 'sup-006',
    supplierName: 'Mamelodi Mega Wholesale',
    transporterId: null,
    transporterName: null,
    status: 'placed',
    items: [
      { productId: 'prod-060', name: 'Vodacom Airtime R10', quantity: 50, unitPrice: 9.50 },
      { productId: 'prod-061', name: 'MTN Airtime R29', quantity: 30, unitPrice: 27.50 },
      { productId: 'prod-015', name: 'Rooibos Tea Bags (40s)', quantity: 6, unitPrice: 24.00 },
    ],
    totalAmount: 1444.00,
    deliveryFee: 65.00,
    estimatedDelivery: new Date(now + 3 * day).toISOString(),
    actualDelivery: null,
    createdAt: new Date(now).toISOString(),
    paymentMethod: 'Mobile Money',
    notes: 'Call before delivery'
  },
  {
    id: 'ORD-2024-005',
    retailerId: 'ret-001',
    supplierId: 'sup-004',
    supplierName: 'Pretoria North Distributors',
    transporterId: 'trans-003',
    transporterName: 'Speedy Delivery SA',
    status: 'delivered',
    items: [
      { productId: 'prod-010', name: 'Coca-Cola 2L', quantity: 48, unitPrice: 16.50 },
      { productId: 'prod-012', name: 'Stoney Ginger Beer 2L', quantity: 24, unitPrice: 15.50 },
      { productId: 'prod-013', name: 'Jive Cool Drink 1.5L', quantity: 36, unitPrice: 8.50 },
    ],
    totalAmount: 1470.00,
    deliveryFee: 100.00,
    estimatedDelivery: new Date(now - 5 * day).toISOString(),
    actualDelivery: new Date(now - 5 * day + 5400000).toISOString(),
    createdAt: new Date(now - 5 * day - 10800000).toISOString(),
    paymentMethod: 'EFT',
    notes: ''
  },
  {
    id: 'ORD-2024-006',
    retailerId: 'ret-001',
    supplierId: 'sup-003',
    supplierName: 'GaRankuwa Fresh Depot',
    transporterId: 'trans-001',
    transporterName: "Lucky's Bakkie Services",
    status: 'delivered',
    items: [
      { productId: 'prod-001', name: 'Albany Superior White Bread', quantity: 25, unitPrice: 14.50 },
      { productId: 'prod-030', name: 'Clover Fresh Milk 2L', quantity: 18, unitPrice: 28.00 },
      { productId: 'prod-070', name: 'Blue Ribbon Brown Bread', quantity: 15, unitPrice: 13.00 },
    ],
    totalAmount: 1061.50,
    deliveryFee: 60.00,
    estimatedDelivery: new Date(now - 7 * day).toISOString(),
    actualDelivery: new Date(now - 7 * day + 4200000).toISOString(),
    createdAt: new Date(now - 7 * day - 14400000).toISOString(),
    paymentMethod: 'Cash',
    notes: ''
  },
  {
    id: 'ORD-2024-007',
    retailerId: 'ret-001',
    supplierId: 'sup-001',
    supplierName: 'Tshwane Cash & Carry',
    transporterId: null,
    transporterName: null,
    status: 'cancelled',
    items: [
      { productId: 'prod-044', name: 'Surf Washing Powder 2kg', quantity: 10, unitPrice: 55.00 },
    ],
    totalAmount: 550.00,
    deliveryFee: 50.00,
    estimatedDelivery: null,
    actualDelivery: null,
    createdAt: new Date(now - 3 * day).toISOString(),
    paymentMethod: 'Cash',
    notes: 'Cancelled - out of stock at supplier'
  }
];

// Sales records for P&L calculations
export const salesRecords = [
  // Today
  { id: 's-001', productId: 'prod-001', name: 'Albany Superior White Bread', quantity: 8, total: 151.92, payment: 'cash', date: new Date(now - 3600000).toISOString() },
  { id: 's-002', productId: 'prod-030', name: 'Clover Fresh Milk 2L', quantity: 5, total: 184.95, payment: 'cash', date: new Date(now - 7200000).toISOString() },
  { id: 's-003', productId: 'prod-010', name: 'Coca-Cola 2L', quantity: 6, total: 149.94, payment: 'cash', date: new Date(now - 10800000).toISOString() },
  { id: 's-004', productId: 'prod-060', name: 'Vodacom Airtime R10', quantity: 12, total: 120.00, payment: 'cash', date: new Date(now - 14400000).toISOString() },
  { id: 's-005', productId: 'prod-024', name: 'Bar One 55g', quantity: 15, total: 224.85, payment: 'cash', date: new Date(now - 5400000).toISOString() },

  // Yesterday
  { id: 's-010', productId: 'prod-001', name: 'Albany Superior White Bread', quantity: 10, total: 189.90, payment: 'cash', date: new Date(now - day - 3600000).toISOString() },
  { id: 's-011', productId: 'prod-002', name: 'Sasko Premium Maize Meal 2.5kg', quantity: 4, total: 159.96, payment: 'cash', date: new Date(now - day - 7200000).toISOString() },
  { id: 's-012', productId: 'prod-020', name: 'Simba Chips 125g', quantity: 8, total: 143.92, payment: 'cash', date: new Date(now - day - 10800000).toISOString() },
  { id: 's-013', productId: 'prod-040', name: 'Sunlight Dishwashing Liquid', quantity: 3, total: 107.97, payment: 'mobile', date: new Date(now - day - 14400000).toISOString() },
  { id: 's-014', productId: 'prod-012', name: 'Stoney Ginger Beer 2L', quantity: 7, total: 167.93, payment: 'cash', date: new Date(now - day - 5400000).toISOString() },
  { id: 's-015', productId: 'prod-061', name: 'MTN Airtime R29', quantity: 8, total: 232.00, payment: 'cash', date: new Date(now - day - 9000000).toISOString() },

  // 2 days ago
  { id: 's-020', productId: 'prod-001', name: 'Albany Superior White Bread', quantity: 12, total: 227.88, payment: 'cash', date: new Date(now - 2 * day - 3600000).toISOString() },
  { id: 's-021', productId: 'prod-030', name: 'Clover Fresh Milk 2L', quantity: 8, total: 295.92, payment: 'cash', date: new Date(now - 2 * day - 7200000).toISOString() },
  { id: 's-022', productId: 'prod-024', name: 'Bar One 55g', quantity: 20, total: 299.80, payment: 'cash', date: new Date(now - 2 * day - 10800000).toISOString() },
  { id: 's-023', productId: 'prod-033', name: 'Rainbow Chicken Eggs (6)', quantity: 5, total: 164.95, payment: 'mobile', date: new Date(now - 2 * day - 14400000).toISOString() },

  // 3-6 days ago (summarized)
  { id: 's-030', productId: 'prod-010', name: 'Coca-Cola 2L', quantity: 14, total: 349.86, payment: 'cash', date: new Date(now - 3 * day).toISOString() },
  { id: 's-031', productId: 'prod-002', name: 'Sasko Maize Meal', quantity: 6, total: 239.94, payment: 'cash', date: new Date(now - 3 * day).toISOString() },
  { id: 's-032', productId: 'prod-001', name: 'Albany Bread', quantity: 15, total: 284.85, payment: 'cash', date: new Date(now - 4 * day).toISOString() },
  { id: 's-033', productId: 'prod-020', name: 'Simba Chips', quantity: 12, total: 215.88, payment: 'cash', date: new Date(now - 4 * day).toISOString() },
  { id: 's-034', productId: 'prod-030', name: 'Clover Milk', quantity: 10, total: 369.90, payment: 'cash', date: new Date(now - 5 * day).toISOString() },
  { id: 's-035', productId: 'prod-012', name: 'Stoney', quantity: 8, total: 191.92, payment: 'cash', date: new Date(now - 5 * day).toISOString() },
  { id: 's-036', productId: 'prod-040', name: 'Sunlight', quantity: 5, total: 179.95, payment: 'cash', date: new Date(now - 6 * day).toISOString() },
  { id: 's-037', productId: 'prod-024', name: 'Bar One', quantity: 18, total: 269.82, payment: 'cash', date: new Date(now - 6 * day).toISOString() },
];

// Credit ledger entries
export const credits = [
  { id: 'cr-001', customerName: 'Mama Dlamini', amount: 85.50, isRepaid: false, dueDate: new Date(now + 7 * day).toISOString(), createdAt: new Date(now - 3 * day).toISOString(), items: 'Bread x3, Milk x2' },
  { id: 'cr-002', customerName: 'Bra Mike', amount: 42.00, isRepaid: true, dueDate: new Date(now - day).toISOString(), createdAt: new Date(now - 5 * day).toISOString(), items: 'Maize Meal, Sugar' },
  { id: 'cr-003', customerName: 'Sis Nombuso', amount: 156.00, isRepaid: false, dueDate: new Date(now + 3 * day).toISOString(), createdAt: new Date(now - 2 * day).toISOString(), items: 'Weekly groceries' },
  { id: 'cr-004', customerName: 'Thabiso M.', amount: 29.00, isRepaid: false, dueDate: new Date(now + 14 * day).toISOString(), createdAt: new Date(now - day).toISOString(), items: 'Airtime R29' },
  { id: 'cr-005', customerName: 'Gogo Khumalo', amount: 210.00, isRepaid: false, dueDate: new Date(now - 2 * day).toISOString(), createdAt: new Date(now - 10 * day).toISOString(), items: 'Monthly staples' },
  { id: 'cr-006', customerName: 'Peter N.', amount: 65.00, isRepaid: true, dueDate: new Date(now - 3 * day).toISOString(), createdAt: new Date(now - 8 * day).toISOString(), items: 'Cold drinks, snacks' },
];

// Expense records
export const expenses = [
  { id: 'exp-001', category: 'Stock', description: 'GaRankuwa Fresh Depot - Weekly bread & dairy', amount: 846.00, date: new Date(now - 2 * day).toISOString() },
  { id: 'exp-002', category: 'Transport', description: "Lucky's Bakkie - delivery fee", amount: 60.00, date: new Date(now - 2 * day).toISOString() },
  { id: 'exp-003', category: 'Rent', description: 'Monthly shop rental', amount: 2500.00, date: new Date(now - 5 * day).toISOString() },
  { id: 'exp-004', category: 'Utilities', description: 'Electricity prepaid', amount: 350.00, date: new Date(now - 4 * day).toISOString() },
  { id: 'exp-005', category: 'Stock', description: 'Pretoria North - Beverages order', amount: 1470.00, date: new Date(now - 5 * day).toISOString() },
  { id: 'exp-006', category: 'Transport', description: 'Speedy Delivery - beverage delivery', amount: 100.00, date: new Date(now - 5 * day).toISOString() },
  { id: 'exp-007', category: 'Maintenance', description: 'Fridge repair', amount: 450.00, date: new Date(now - 6 * day).toISOString() },
  { id: 'exp-008', category: 'Stock', description: 'GaRankuwa Fresh - Bread & milk', amount: 1061.50, date: new Date(now - 7 * day).toISOString() },
];

export default orders;
