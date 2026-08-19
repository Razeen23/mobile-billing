import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const categories = ['Groceries', 'Beverages', 'Dairy', 'Snacks', 'Personal Care'];
const brands = ['Amul', 'Britannia', 'Parle', 'Hindustan Unilever', 'Nestle'];
const units = [
  { name: 'Piece', symbol: 'pc' },
  { name: 'Kilogram', symbol: 'kg' },
  { name: 'Litre', symbol: 'L' },
  { name: 'Pack', symbol: 'pk' },
];

const products = [
  {
    name: 'Basmati Rice 1kg',
    sku: 'GRO-RICE-1KG',
    barcode: '8901234567890',
    category: 'Groceries',
    brand: 'Amul',
    unit: 'Kilogram',
    hsn: '1006',
    gstRate: 0,
    purchasePrice: 85,
    sellingPrice: 120,
    stock: 50,
    minStock: 10,
  },
  {
    name: 'Full Cream Milk 1L',
    sku: 'DAI-MILK-1L',
    barcode: '8901234567891',
    category: 'Dairy',
    brand: 'Amul',
    unit: 'Litre',
    hsn: '0401',
    gstRate: 5,
    purchasePrice: 52,
    sellingPrice: 65,
    stock: 30,
    minStock: 15,
  },
  {
    name: 'Good Day Butter Cookies',
    sku: 'SNK-COOKIE-200G',
    barcode: '8901234567892',
    category: 'Snacks',
    brand: 'Britannia',
    unit: 'Pack',
    hsn: '1905',
    gstRate: 12,
    purchasePrice: 28,
    sellingPrice: 40,
    stock: 40,
    minStock: 10,
  },
  {
    name: 'Parle-G Biscuits',
    sku: 'SNK-PARLEG-250G',
    barcode: '8901234567893',
    category: 'Snacks',
    brand: 'Parle',
    unit: 'Pack',
    hsn: '1905',
    gstRate: 12,
    purchasePrice: 18,
    sellingPrice: 30,
    stock: 60,
    minStock: 20,
  },
  {
    name: 'Maggi Noodles 2-Min',
    sku: 'GRO-MAGGI-70G',
    barcode: '8901234567894',
    category: 'Groceries',
    brand: 'Nestle',
    unit: 'Pack',
    hsn: '1902',
    gstRate: 12,
    purchasePrice: 10,
    sellingPrice: 14,
    stock: 100,
    minStock: 25,
  },
  {
    name: 'Coca-Cola 600ml',
    sku: 'BEV-COKE-600',
    barcode: '8901234567895',
    category: 'Beverages',
    brand: 'Nestle',
    unit: 'Piece',
    hsn: '2202',
    gstRate: 28,
    purchasePrice: 28,
    sellingPrice: 40,
    stock: 48,
    minStock: 12,
  },
  {
    name: 'Surf Excel Matic 1kg',
    sku: 'PC-SURF-1KG',
    barcode: '8901234567896',
    category: 'Personal Care',
    brand: 'Hindustan Unilever',
    unit: 'Pack',
    hsn: '3402',
    gstRate: 18,
    purchasePrice: 180,
    sellingPrice: 245,
    stock: 20,
    minStock: 5,
  },
  {
    name: 'Dove Soap 125g',
    sku: 'PC-DOVE-125G',
    barcode: '8901234567897',
    category: 'Personal Care',
    brand: 'Hindustan Unilever',
    unit: 'Piece',
    hsn: '3401',
    gstRate: 18,
    purchasePrice: 55,
    sellingPrice: 75,
    stock: 35,
    minStock: 10,
  },
  {
    name: 'Toor Dal 1kg',
    sku: 'GRO-DAL-1KG',
    barcode: '8901234567898',
    category: 'Groceries',
    brand: 'Amul',
    unit: 'Kilogram',
    hsn: '0713',
    gstRate: 0,
    purchasePrice: 110,
    sellingPrice: 140,
    stock: 25,
    minStock: 8,
  },
  {
    name: 'Lays Classic Salted',
    sku: 'SNK-LAYS-52G',
    barcode: '8901234567899',
    category: 'Snacks',
    brand: 'Nestle',
    unit: 'Pack',
    hsn: '2005',
    gstRate: 12,
    purchasePrice: 15,
    sellingPrice: 20,
    stock: 55,
    minStock: 15,
  },
];

const customers = [
  {
    name: 'Rahul Sharma',
    phone: '9876543210',
    email: 'rahul.sharma@example.com',
    address: '12 MG Road, Bangalore',
    gstNumber: '29ABCDE1234F1Z5',
  },
  {
    name: 'Priya Patel',
    phone: '9123456780',
    email: 'priya.patel@example.com',
    address: '45 Park Street, Kolkata',
  },
  {
    name: 'Walk-in Customer',
    phone: '9000000001',
  },
  {
    name: 'Green Valley Apartments',
    phone: '9988776655',
    email: 'billing@greenvalley.in',
    address: 'Green Valley, Sector 14, Noida',
    gstNumber: '09FGHIJ5678K1Z2',
  },
  {
    name: 'Anil Kumar',
    phone: '9765432109',
    address: '78 Brigade Road, Bangalore',
  },
];

const suppliers = [
  {
    name: 'Metro Cash & Carry',
    phone: '8045678901',
    email: 'orders@metro.co.in',
    address: 'Yeshwanthpur, Bangalore',
    gstNumber: '29AABCM1234A1Z5',
  },
  {
    name: 'Amul Distributors',
    phone: '7945678901',
    email: 'supply@amuldist.com',
    address: 'Anand, Gujarat',
    gstNumber: '24AABCA1234B1Z6',
  },
  {
    name: 'HUL Wholesale',
    phone: '2267890123',
    email: 'wholesale@hul.com',
    address: 'Andheri East, Mumbai',
    gstNumber: '27AABCH1234C1Z7',
  },
  {
    name: 'Local Farm Produce',
    phone: '9012345678',
    address: 'KR Market, Bangalore',
  },
];

async function seedTenant(tenantId: string, tenantName: string) {
  console.log(`Seeding tenant: ${tenantName}`);

  const categoryMap = new Map<string, string>();
  for (const name of categories) {
    const category = await prisma.category.upsert({
      where: { tenantId_name: { tenantId, name } },
      update: {},
      create: { tenantId, name },
    });
    categoryMap.set(name, category.id);
  }

  const brandMap = new Map<string, string>();
  for (const name of brands) {
    const brand = await prisma.brand.upsert({
      where: { tenantId_name: { tenantId, name } },
      update: {},
      create: { tenantId, name },
    });
    brandMap.set(name, brand.id);
  }

  const unitMap = new Map<string, string>();
  for (const { name, symbol } of units) {
    const unit = await prisma.unit.upsert({
      where: { tenantId_name: { tenantId, name } },
      update: {},
      create: { tenantId, name, symbol },
    });
    unitMap.set(name, unit.id);
  }

  for (const product of products) {
    await prisma.product.upsert({
      where: { tenantId_sku: { tenantId, sku: product.sku } },
      update: {
        name: product.name,
        barcode: product.barcode,
        categoryId: categoryMap.get(product.category),
        brandId: brandMap.get(product.brand),
        unitId: unitMap.get(product.unit),
        hsn: product.hsn,
        gstRate: product.gstRate,
        purchasePrice: product.purchasePrice,
        sellingPrice: product.sellingPrice,
        stock: product.stock,
        minStock: product.minStock,
        isActive: true,
      },
      create: {
        tenantId,
        name: product.name,
        sku: product.sku,
        barcode: product.barcode,
        categoryId: categoryMap.get(product.category),
        brandId: brandMap.get(product.brand),
        unitId: unitMap.get(product.unit),
        hsn: product.hsn,
        gstRate: product.gstRate,
        purchasePrice: product.purchasePrice,
        sellingPrice: product.sellingPrice,
        stock: product.stock,
        minStock: product.minStock,
      },
    });
  }

  for (const customer of customers) {
    const existing = customer.phone
      ? await prisma.customer.findFirst({ where: { tenantId, phone: customer.phone } })
      : null;

    if (!existing) {
      await prisma.customer.create({ data: { tenantId, ...customer } });
    }
  }

  for (const supplier of suppliers) {
    const existing = supplier.phone
      ? await prisma.supplier.findFirst({ where: { tenantId, phone: supplier.phone } })
      : null;

    if (!existing) {
      await prisma.supplier.create({ data: { tenantId, ...supplier } });
    }
  }
}

async function main() {
  const tenants = await prisma.tenant.findMany({ select: { id: true, name: true } });

  if (tenants.length === 0) {
    console.log('No tenants found. Register a store first, then run: pnpm db:seed');
    return;
  }

  for (const tenant of tenants) {
    await seedTenant(tenant.id, tenant.name);
  }

  console.log(`Done. Seeded ${products.length} products, ${customers.length} customers, and ${suppliers.length} suppliers per tenant.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
