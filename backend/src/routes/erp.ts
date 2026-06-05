import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { authenticate, authorize } from '../middleware/auth';
import { OrderStatus } from '@prisma/client';

const router = Router();
router.use(authenticate);

// ─── Products ───────────────────────────────────────────
router.get('/products', async (_req, res, next) => {
  try {
    const products = await prisma.product.findMany({
      where: { active: true },
      include: { supplier: { select: { id: true, name: true } }, inventory: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(products);
  } catch (err) {
    next(err);
  }
});

router.post('/products', authorize('ADMIN', 'MANAGER'), async (req, res, next) => {
  try {
    const schema = z.object({
      sku: z.string().min(1),
      name: z.string().min(1),
      description: z.string().optional(),
      category: z.string().min(1),
      size: z.string().optional(),
      color: z.string().optional(),
      unitPrice: z.number().positive(),
      costPrice: z.number().positive(),
      minStock: z.number().int().min(0).default(10),
      supplierId: z.string(),
    });
    const data = schema.parse(req.body);
    const product = await prisma.product.create({ data, include: { supplier: true } });
    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
});

// ─── Suppliers ──────────────────────────────────────────
router.get('/suppliers', async (_req, res, next) => {
  try {
    const suppliers = await prisma.supplier.findMany({
      where: { active: true },
      include: { _count: { select: { products: true } } },
      orderBy: { name: 'asc' },
    });
    res.json(suppliers);
  } catch (err) {
    next(err);
  }
});

router.post('/suppliers', authorize('ADMIN', 'MANAGER'), async (req, res, next) => {
  try {
    const schema = z.object({
      name: z.string().min(1),
      contactName: z.string().min(1),
      email: z.string().email(),
      phone: z.string().min(1),
      address: z.string().min(1),
      country: z.string().default('Uzbekistan'),
    });
    const supplier = await prisma.supplier.create({ data: schema.parse(req.body) });
    res.status(201).json(supplier);
  } catch (err) {
    next(err);
  }
});

// ─── Orders ─────────────────────────────────────────────
router.get('/orders', async (req, res, next) => {
  try {
    const status = req.query.status as OrderStatus | undefined;
    const orders = await prisma.order.findMany({
      where: status ? { status } : undefined,
      include: {
        customer: { select: { id: true, companyName: true } },
        user: { select: { firstName: true, lastName: true } },
        items: { include: { product: { select: { name: true, sku: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(orders);
  } catch (err) {
    next(err);
  }
});

router.post('/orders', async (req, res, next) => {
  try {
    const schema = z.object({
      customerId: z.string(),
      notes: z.string().optional(),
      items: z.array(
        z.object({
          productId: z.string(),
          quantity: z.number().int().positive(),
        })
      ).min(1),
    });
    const { customerId, notes, items } = schema.parse(req.body);

    const products = await prisma.product.findMany({
      where: { id: { in: items.map((i) => i.productId) } },
    });
    const productMap = new Map(products.map((p) => [p.id, p]));

    let totalAmount = 0;
    const orderItems = items.map((item) => {
      const product = productMap.get(item.productId);
      if (!product) throw new Error(`Product ${item.productId} not found`);
      const unitPrice = Number(product.unitPrice);
      const subtotal = unitPrice * item.quantity;
      totalAmount += subtotal;
      return { productId: item.productId, quantity: item.quantity, unitPrice, subtotal };
    });

    const orderNumber = `CW-${Date.now().toString(36).toUpperCase()}`;
    const order = await prisma.order.create({
      data: {
        orderNumber,
        customerId,
        userId: req.user!.userId,
        totalAmount,
        notes,
        items: { create: orderItems },
      },
      include: {
        customer: true,
        items: { include: { product: true } },
      },
    });
    res.status(201).json(order);
  } catch (err) {
    next(err);
  }
});

router.patch('/orders/:id/status', authorize('ADMIN', 'MANAGER', 'WAREHOUSE_STAFF'), async (req, res, next) => {
  try {
    const schema = z.object({ status: z.nativeEnum(OrderStatus) });
    const { status } = schema.parse(req.body);
    const extra: Record<string, Date> = {};
    if (status === 'SHIPPED') extra.shippedAt = new Date();
    if (status === 'DELIVERED') extra.deliveredAt = new Date();

    const order = await prisma.order.update({
      where: { id: req.params.id as string },
      data: { status, ...extra },
      include: { customer: true, items: { include: { product: true } } },
    });
    res.json(order);
  } catch (err) {
    next(err);
  }
});

// ─── ERP Dashboard Stats ────────────────────────────────
router.get('/stats', async (_req, res, next) => {
  try {
    const [totalProducts, totalOrders, pendingOrders, revenue] = await Promise.all([
      prisma.product.count({ where: { active: true } }),
      prisma.order.count(),
      prisma.order.count({ where: { status: { in: ['PENDING', 'CONFIRMED', 'PROCESSING'] } } }),
      prisma.order.aggregate({
        _sum: { totalAmount: true },
        where: { status: { not: 'CANCELLED' } },
      }),
    ]);
    res.json({
      totalProducts,
      totalOrders,
      pendingOrders,
      totalRevenue: Number(revenue._sum.totalAmount ?? 0),
    });
  } catch (err) {
    next(err);
  }
});

export default router;
