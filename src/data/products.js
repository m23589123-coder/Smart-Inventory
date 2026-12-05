/** DEMONSTRATION DATA ONLY — fictional products for the UI prototype. */

/** Fixed reference date so the demo looks the same whenever it is presented. */
export const DEMO_TODAY = '2026-12-05'

export const categories = {
  food: { ar: 'مواد غذائية', en: 'Food & Grocery' },
  dairy: { ar: 'ألبان ومبردات', en: 'Dairy & Chilled' },
  drinks: { ar: 'مشروبات', en: 'Beverages' },
  health: { ar: 'صحة وعناية', en: 'Health & Care' },
  cleaning: { ar: 'منظفات', en: 'Cleaning' },
  electronics: { ar: 'إلكترونيات', en: 'Electronics' },
  stationery: { ar: 'قرطاسية', en: 'Stationery' },
}

export const units = {
  piece: { ar: 'قطعة', en: 'Piece' },
  box: { ar: 'علبة', en: 'Box' },
  pack: { ar: 'عبوة', en: 'Pack' },
  bottle: { ar: 'زجاجة', en: 'Bottle' },
  bag: { ar: 'كيس', en: 'Bag' },
  carton: { ar: 'كرتون', en: 'Carton' },
}

// id, nameAr, nameEn, category, unit, quantity, minStock, cost, price, expiry
const rows = [
  [1001, 'أرز بسمتي 5 كجم', 'Basmati Rice 5 kg', 'food', 'bag', 142, 40, 32, 44, '2027-08-14'],
  [1002, 'سكر أبيض 2 كجم', 'White Sugar 2 kg', 'food', 'bag', 96, 50, 7, 9.5, '2028-01-30'],
  [1003, 'زيت دوار الشمس 1.5 لتر', 'Sunflower Oil 1.5 L', 'food', 'bottle', 28, 35, 13, 18, '2027-03-22'],
  [1004, 'معكرونة إسباغيتي 500 جم', 'Spaghetti Pasta 500 g', 'food', 'pack', 210, 60, 3, 4.5, '2027-06-09'],
  [1005, 'تونة خفيفة معلبة 185 جم', 'Light Canned Tuna 185 g', 'food', 'box', 164, 70, 5.5, 8, '2027-11-02'],
  [1006, 'معجون طماطم 400 جم', 'Tomato Paste 400 g', 'food', 'box', 0, 45, 3.2, 5, '2027-02-17'],
  [1007, 'تمر سكري 1 كجم', 'Sukkari Dates 1 kg', 'food', 'box', 58, 25, 18, 28, '2026-12-29'],
  [1008, 'خبز توست أسمر', 'Brown Toast Bread', 'food', 'pack', 34, 20, 4, 6, '2026-12-08'],
  [2001, 'حليب طويل الأجل 1 لتر', 'Long-life Milk 1 L', 'dairy', 'carton', 188, 80, 4, 5.5, '2027-01-18'],
  [2002, 'لبنة طازجة 500 جم', 'Fresh Labneh 500 g', 'dairy', 'box', 22, 30, 8, 12, '2026-12-12'],
  [2003, 'جبنة شيدر 400 جم', 'Cheddar Cheese 400 g', 'dairy', 'pack', 47, 25, 14, 20, '2027-01-02'],
  [2004, 'زبادي يوناني 150 جم', 'Greek Yogurt 150 g', 'dairy', 'box', 18, 40, 2.5, 4, '2026-12-03'],
  [2005, 'زبدة غير مملحة 200 جم', 'Unsalted Butter 200 g', 'dairy', 'pack', 65, 30, 7.5, 11, '2027-04-10'],
  [3001, 'مياه معدنية 330 مل × 40', 'Mineral Water 330 ml × 40', 'drinks', 'carton', 120, 50, 11, 16, '2027-09-30'],
  [3002, 'عصير برتقال 1 لتر', 'Orange Juice 1 L', 'drinks', 'carton', 39, 35, 5, 7.5, '2026-12-24'],
  [3003, 'قهوة عربية 500 جم', 'Arabic Coffee 500 g', 'drinks', 'pack', 12, 20, 26, 39, '2027-05-05'],
  [3004, 'شاي أسود 100 كيس', 'Black Tea 100 Bags', 'drinks', 'box', 87, 30, 10, 15, '2028-03-12'],
  [4001, 'معقم يدين 500 مل', 'Hand Sanitizer 500 ml', 'health', 'bottle', 74, 30, 8, 13, '2027-10-20'],
  [4002, 'شامبو للشعر 400 مل', 'Hair Shampoo 400 ml', 'health', 'bottle', 53, 25, 12, 19, '2027-07-01'],
  [4003, 'معجون أسنان 120 مل', 'Toothpaste 120 ml', 'health', 'box', 9, 30, 6, 10, '2027-12-15'],
  [4004, 'فيتامين سي 30 قرصًا', 'Vitamin C 30 Tablets', 'health', 'box', 41, 20, 15, 24, '2027-01-04'],
  [4005, 'كمامات طبية × 50', 'Medical Face Masks × 50', 'health', 'box', 132, 40, 9, 15, '2029-02-01'],
  [5001, 'سائل غسيل الأطباق 1 لتر', 'Dishwashing Liquid 1 L', 'cleaning', 'bottle', 69, 35, 6, 9, null],
  [5002, 'مسحوق غسيل 3 كجم', 'Laundry Detergent 3 kg', 'cleaning', 'bag', 24, 25, 24, 34, null],
  [5003, 'مناديل ورقية × 10', 'Facial Tissues × 10', 'cleaning', 'pack', 156, 60, 13, 19, null],
  [5004, 'أكياس نفايات × 30', 'Garbage Bags × 30', 'cleaning', 'pack', 91, 40, 5, 8, null],
  [6001, 'شاحن USB-C بقدرة 30 واط', 'USB-C Charger 30 W', 'electronics', 'piece', 36, 15, 38, 65, null],
  [6002, 'سماعة أذن لاسلكية', 'Wireless Earbuds', 'electronics', 'piece', 11, 12, 85, 139, null],
  [6003, 'بطاريات AA × 8', 'AA Batteries × 8', 'electronics', 'pack', 83, 30, 11, 18, '2030-06-01'],
  [6004, 'كابل HDMI بطول مترين', 'HDMI Cable 2 m', 'electronics', 'piece', 44, 10, 14, 29, null],
  [7001, 'دفتر ملاحظات A5', 'A5 Notebook', 'stationery', 'piece', 175, 50, 4, 8, null],
  [7002, 'أقلام حبر جاف × 12', 'Ballpoint Pens × 12', 'stationery', 'pack', 8, 20, 7, 12, null],
  [7003, 'ورق طباعة A4 × 500', 'A4 Printing Paper × 500', 'stationery', 'pack', 63, 40, 14, 21, null],
]

export const initialProducts = rows.map(
  ([n, ar, en, category, unit, quantity, minStock, cost, price, expiry]) => ({
    id: `PRD-${n}`,
    name: { ar, en },
    category,
    unit,
    quantity,
    minStock,
    cost,
    price,
    expiry,
  }),
)
