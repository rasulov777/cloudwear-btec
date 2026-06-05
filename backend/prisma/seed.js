"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('Seeding CloudWear database...');
    const password = await bcryptjs_1.default.hash('Admin@2026', 12);
    const admin = await prisma.user.upsert({
        where: { email: 'admin@cloudwear.com' },
        update: {},
        create: {
            email: 'admin@cloudwear.com',
            password,
            firstName: 'Ismoil',
            lastName: 'Rasulov',
            role: client_1.UserRole.ADMIN,
        },
    });
    const manager = await prisma.user.upsert({
        where: { email: 'manager@cloudwear.com' },
        update: {},
        create: {
            email: 'manager@cloudwear.com',
            password,
            firstName: 'Dilnoza',
            lastName: 'Karimova',
            role: client_1.UserRole.MANAGER,
        },
    });
    await prisma.user.upsert({
        where: { email: 'warehouse@cloudwear.com' },
        update: {},
        create: {
            email: 'warehouse@cloudwear.com',
            password,
            firstName: 'Jasur',
            lastName: 'Toshmatov',
            role: client_1.UserRole.WAREHOUSE_STAFF,
        },
    });
    await prisma.user.upsert({
        where: { email: 'sales@cloudwear.com' },
        update: {},
        create: {
            email: 'sales@cloudwear.com',
            password,
            firstName: 'Nilufar',
            lastName: 'Yusupova',
            role: client_1.UserRole.SALES_REP,
        },
    });
    const suppliers = await Promise.all([
        prisma.supplier.create({
            data: {
                name: 'Tashkent Textile Group',
                contactName: 'Alisher Nazarov',
                email: 'orders@ttg.uz',
                phone: '+998 71 123 4567',
                address: 'Yunusabad tumani, Amir Temur ko\'chasi 45',
                country: 'Uzbekistan',
            },
        }),
        prisma.supplier.create({
            data: {
                name: 'Fergana Cotton Mills',
                contactName: 'Bobur Rahimov',
                email: 'sales@fcm.uz',
                phone: '+998 73 234 5678',
                address: 'Marg\'ilon sh., Sanoat ko\'chasi 12',
                country: 'Uzbekistan',
            },
        }),
        prisma.supplier.create({
            data: {
                name: 'Istanbul Fashion Export',
                contactName: 'Mehmet Yilmaz',
                email: 'export@ife.com.tr',
                phone: '+90 212 345 6789',
                address: 'Laleli, Fatih, Istanbul',
                country: 'Turkey',
            },
        }),
    ]);
    const products = await Promise.all([
        prisma.product.create({ data: { sku: 'CW-MEN-TSH-001', name: 'Classic Cotton T-Shirt', category: 'Men', size: 'M', color: 'White', unitPrice: 8.50, costPrice: 4.20, minStock: 50, supplierId: suppliers[0].id, description: '100% premium cotton, wholesale pack of 12' } }),
        prisma.product.create({ data: { sku: 'CW-MEN-JNS-002', name: 'Slim Fit Denim Jeans', category: 'Men', size: '32', color: 'Blue', unitPrice: 22.00, costPrice: 12.50, minStock: 30, supplierId: suppliers[0].id, description: 'Stretch denim, modern slim fit' } }),
        prisma.product.create({ data: { sku: 'CW-WOM-BLS-003', name: 'Silk Blend Blouse', category: 'Women', size: 'S', color: 'Cream', unitPrice: 18.75, costPrice: 9.80, minStock: 25, supplierId: suppliers[1].id, description: 'Elegant silk-cotton blend blouse' } }),
        prisma.product.create({ data: { sku: 'CW-WOM-DRS-004', name: 'Floral Summer Dress', category: 'Women', size: 'M', color: 'Floral', unitPrice: 28.50, costPrice: 15.00, minStock: 20, supplierId: suppliers[1].id, description: 'Lightweight floral print summer dress' } }),
        prisma.product.create({ data: { sku: 'CW-KID-HDY-005', name: 'Kids Hooded Sweatshirt', category: 'Kids', size: '8Y', color: 'Navy', unitPrice: 14.00, costPrice: 7.50, minStock: 40, supplierId: suppliers[0].id, description: 'Warm fleece-lined hoodie for children' } }),
        prisma.product.create({ data: { sku: 'CW-ACC-SCF-006', name: 'Pashmina Scarf', category: 'Accessories', color: 'Burgundy', unitPrice: 12.00, costPrice: 5.50, minStock: 35, supplierId: suppliers[2].id, description: 'Luxury pashmina blend scarf' } }),
        prisma.product.create({ data: { sku: 'CW-MEN-PLO-007', name: 'Polo Shirt Premium', category: 'Men', size: 'L', color: 'Black', unitPrice: 15.50, costPrice: 8.00, minStock: 40, supplierId: suppliers[2].id, description: 'Premium pique polo shirt' } }),
        prisma.product.create({ data: { sku: 'CW-WOM-JKT-008', name: 'Wool Blend Jacket', category: 'Women', size: 'M', color: 'Charcoal', unitPrice: 45.00, costPrice: 25.00, minStock: 15, supplierId: suppliers[2].id, description: 'Tailored wool blend blazer jacket' } }),
    ]);
    const warehouses = await Promise.all([
        prisma.warehouse.create({ data: { name: 'Tashkent Central Warehouse', code: 'TSH-01', address: 'Chilanzar tumani, Bunyodkor 1', city: 'Tashkent', capacity: 50000 } }),
        prisma.warehouse.create({ data: { name: 'Samarkand Regional Hub', code: 'SMK-01', address: 'Registon ko\'chasi 78', city: 'Samarkand', capacity: 25000 } }),
        prisma.warehouse.create({ data: { name: 'Fergana Distribution Center', code: 'FRG-01', address: 'Mustaqillik 156', city: 'Fergana', capacity: 20000 } }),
    ]);
    for (const product of products) {
        for (const warehouse of warehouses) {
            const qty = Math.floor(Math.random() * 200) + 50;
            await prisma.inventory.create({
                data: { productId: product.id, warehouseId: warehouse.id, quantity: qty, location: `A${Math.floor(Math.random() * 10) + 1}-${Math.floor(Math.random() * 20) + 1}` },
            });
        }
    }
    const customers = await Promise.all([
        prisma.customer.create({ data: { companyName: 'Silk Road Retail Chain', contactName: 'Rustam Bekmurodov', email: 'orders@silkroad.uz', phone: '+998 90 111 2233', address: 'Navoi ko\'chasi 34', city: 'Tashkent', tier: 'Enterprise', creditLimit: 200000 } }),
        prisma.customer.create({ data: { companyName: 'Bukhara Fashion House', contactName: 'Maftuna Ergasheva', email: 'buying@bukhara-fashion.uz', phone: '+998 65 222 3344', address: 'M.Iqbol 12', city: 'Bukhara', tier: 'Premium', creditLimit: 100000 } }),
        prisma.customer.create({ data: { companyName: 'Andijan Textile Market', contactName: 'Sherzod Aliyev', email: 'info@andijan-textile.uz', phone: '+998 74 333 4455', address: 'Bobur shoh 89', city: 'Andijan', tier: 'Standard', creditLimit: 50000 } }),
        prisma.customer.create({ data: { companyName: 'Namangan Clothing Co.', contactName: 'Gulnora Saidova', email: 'sales@namangan-clothing.uz', phone: '+998 69 444 5566', address: 'Uychi 23', city: 'Namangan', tier: 'Premium', creditLimit: 80000 } }),
        prisma.customer.create({ data: { companyName: 'Khorezm Boutique Group', contactName: 'Otabek Xolmatov', email: 'orders@khorezm-boutique.uz', phone: '+998 62 555 6677', address: 'Alpomish 5', city: 'Urgench', tier: 'Standard', creditLimit: 40000 } }),
    ]);
    const orderStatuses = ['DELIVERED', 'SHIPPED', 'PROCESSING', 'CONFIRMED', 'PENDING'];
    for (let i = 0; i < 15; i++) {
        const customer = customers[i % customers.length];
        const numItems = Math.floor(Math.random() * 3) + 1;
        const selectedProducts = products.sort(() => Math.random() - 0.5).slice(0, numItems);
        let total = 0;
        const items = selectedProducts.map((p) => {
            const qty = Math.floor(Math.random() * 50) + 10;
            const unitPrice = Number(p.unitPrice);
            const subtotal = unitPrice * qty;
            total += subtotal;
            return { productId: p.id, quantity: qty, unitPrice, subtotal };
        });
        await prisma.order.create({
            data: {
                orderNumber: `CW-2026-${String(i + 1).padStart(4, '0')}`,
                status: orderStatuses[i % orderStatuses.length],
                totalAmount: total,
                customerId: customer.id,
                userId: manager.id,
                items: { create: items },
                shippedAt: i < 10 ? new Date(Date.now() - (15 - i) * 86400000) : undefined,
                deliveredAt: i < 5 ? new Date(Date.now() - (10 - i) * 86400000) : undefined,
            },
        });
    }
    await Promise.all([
        prisma.lead.create({ data: { companyName: 'Nukus Fashion Outlet', contactName: 'Kamola Allayarova', email: 'kamola@nukus-fashion.uz', phone: '+998 61 666 7788', source: 'Trade Show', status: client_1.LeadStatus.QUALIFIED, value: 35000, notes: 'Interested in kids clothing line' } }),
        prisma.lead.create({ data: { companyName: 'Jizzakh Retail Network', contactName: 'Farhod Mirzayev', email: 'farhod@jizzakh-retail.uz', source: 'Referral', status: client_1.LeadStatus.CONTACTED, value: 25000 } }),
        prisma.lead.create({ data: { companyName: 'Termez Border Trade LLC', contactName: 'Dilshod Karimov', email: 'dilshod@termez-trade.uz', source: 'Website', status: client_1.LeadStatus.NEW, value: 60000, notes: 'Large order potential for menswear' } }),
        prisma.lead.create({ data: { companyName: 'Qarshi Department Store', contactName: 'Zulfiya Raxmonova', email: 'zulfiya@qarshi-dept.uz', source: 'Cold Call', status: client_1.LeadStatus.PROPOSAL, value: 45000 } }),
        prisma.lead.create({ data: { companyName: 'Gulistan Wholesale Market', contactName: 'Bahodir Tursunov', email: 'bahodir@gulistan-ws.uz', source: 'Website', status: client_1.LeadStatus.WON, value: 55000, customerId: customers[2].id } }),
    ]);
    for (const customer of customers.slice(0, 3)) {
        await prisma.interaction.create({
            data: {
                type: 'Meeting',
                subject: 'Quarterly business review',
                notes: `Discussed order volumes and upcoming season requirements with ${customer.contactName}`,
                customerId: customer.id,
                userId: admin.id,
            },
        });
    }
    for (let i = 0; i < 10; i++) {
        const product = products[i % products.length];
        const warehouse = warehouses[i % warehouses.length];
        await prisma.stockMovement.create({
            data: {
                type: i % 2 === 0 ? client_1.StockMovementType.INBOUND : client_1.StockMovementType.OUTBOUND,
                quantity: Math.floor(Math.random() * 30) + 5,
                reference: `REF-${1000 + i}`,
                productId: product.id,
                warehouseId: warehouse.id,
                userId: admin.id,
            },
        });
    }
    console.log('Seed completed successfully!');
    console.log('Login: admin@cloudwear.com / Admin@2026');
}
main()
    .catch((e) => { console.error(e); process.exit(1); })
    .finally(() => prisma.$disconnect());
//# sourceMappingURL=seed.js.map