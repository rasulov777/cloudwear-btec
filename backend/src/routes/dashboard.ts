import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate } from '../middleware/auth';

const router = Router();
router.use(authenticate);

router.get('/overview', async (_req, res, next) => {
  try {
    const [
      products, orders, customers, warehouses,
      revenue, pendingOrders, newLeads, lowStock,
      recentOrders, recentMovements,
    ] = await Promise.all([
      prisma.product.count({ where: { active: true } }),
      prisma.order.count(),
      prisma.customer.count({ where: { active: true } }),
      prisma.warehouse.count({ where: { active: true } }),
      prisma.order.aggregate({ _sum: { totalAmount: true }, where: { status: { not: 'CANCELLED' } } }),
      prisma.order.count({ where: { status: { in: ['PENDING', 'CONFIRMED', 'PROCESSING'] } } }),
      prisma.lead.count({ where: { status: 'NEW' } }),
      prisma.inventory.findMany({ include: { product: true } }).then((items) =>
        items.filter((i) => i.quantity <= i.product.minStock).length
      ),
      prisma.order.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { customer: { select: { companyName: true } } },
      }),
      prisma.stockMovement.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { warehouse: { select: { name: true } } },
      }),
    ]);

    const ordersByStatus = await prisma.order.groupBy({
      by: ['status'],
      _count: { status: true },
    });

    res.json({
      kpis: {
        products,
        orders,
        customers,
        warehouses,
        totalRevenue: Number(revenue._sum.totalAmount ?? 0),
        pendingOrders,
        newLeads,
        lowStockAlerts: lowStock,
      },
      ordersByStatus: ordersByStatus.map((o) => ({ status: o.status, count: o._count.status })),
      recentOrders,
      recentMovements,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
