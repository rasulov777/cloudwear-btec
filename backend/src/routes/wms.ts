import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { authenticate, authorize } from '../middleware/auth';
import { StockMovementType } from '@prisma/client';

const router = Router();
router.use(authenticate);

// ─── Warehouses ─────────────────────────────────────────
router.get('/warehouses', async (_req, res, next) => {
  try {
    const warehouses = await prisma.warehouse.findMany({
      where: { active: true },
      include: {
        _count: { select: { inventory: true, stockMovements: true } },
        inventory: { include: { product: { select: { name: true, sku: true } } } },
      },
      orderBy: { name: 'asc' },
    });
    res.json(warehouses);
  } catch (err) {
    next(err);
  }
});

router.post('/warehouses', authorize('ADMIN', 'MANAGER'), async (req, res, next) => {
  try {
    const schema = z.object({
      name: z.string().min(1),
      code: z.string().min(2).max(10),
      address: z.string().min(1),
      city: z.string().min(1),
      capacity: z.number().int().positive(),
    });
    const warehouse = await prisma.warehouse.create({ data: schema.parse(req.body) });
    res.status(201).json(warehouse);
  } catch (err) {
    next(err);
  }
});

// ─── Inventory ──────────────────────────────────────────
router.get('/inventory', async (req, res, next) => {
  try {
    const warehouseId = req.query.warehouseId as string | undefined;
    const inventory = await prisma.inventory.findMany({
      where: warehouseId ? { warehouseId } : undefined,
      include: {
        product: { select: { id: true, name: true, sku: true, minStock: true, category: true } },
        warehouse: { select: { id: true, name: true, code: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });
    res.json(inventory);
  } catch (err) {
    next(err);
  }
});

router.get('/inventory/low-stock', async (_req, res, next) => {
  try {
    const inventory = await prisma.inventory.findMany({
      include: { product: true, warehouse: true },
    });
    const lowStock = inventory.filter((inv) => inv.quantity <= inv.product.minStock);
    res.json(lowStock);
  } catch (err) {
    next(err);
  }
});

// ─── Stock Movements ────────────────────────────────────
router.get('/movements', async (req, res, next) => {
  try {
    const warehouseId = req.query.warehouseId as string | undefined;
    const movements = await prisma.stockMovement.findMany({
      where: warehouseId ? { warehouseId } : undefined,
      include: {
        warehouse: { select: { name: true, code: true } },
        user: { select: { firstName: true, lastName: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    res.json(movements);
  } catch (err) {
    next(err);
  }
});

router.post('/movements', authorize('ADMIN', 'MANAGER', 'WAREHOUSE_STAFF'), async (req, res, next) => {
  try {
    const schema = z.object({
      type: z.nativeEnum(StockMovementType),
      productId: z.string(),
      warehouseId: z.string(),
      quantity: z.number().int().positive(),
      reference: z.string().optional(),
      notes: z.string().optional(),
    });
    const data = schema.parse(req.body);

    const movement = await prisma.$transaction(async (tx) => {
      const existing = await tx.inventory.findUnique({
        where: { productId_warehouseId: { productId: data.productId, warehouseId: data.warehouseId } },
      });

      let newQty = existing?.quantity ?? 0;
      if (data.type === 'INBOUND' || data.type === 'ADJUSTMENT') {
        newQty += data.quantity;
      } else if (data.type === 'OUTBOUND') {
        newQty -= data.quantity;
        if (newQty < 0) throw new Error('Insufficient stock');
      }

      await tx.inventory.upsert({
        where: { productId_warehouseId: { productId: data.productId, warehouseId: data.warehouseId } },
        create: { productId: data.productId, warehouseId: data.warehouseId, quantity: Math.max(0, newQty) },
        update: { quantity: newQty },
      });

      return tx.stockMovement.create({
        data: { ...data, userId: req.user!.userId },
        include: { warehouse: true },
      });
    });

    res.status(201).json(movement);
  } catch (err) {
    if (err instanceof Error && err.message === 'Insufficient stock') {
      return res.status(400).json({ error: err.message });
    }
    next(err);
  }
});

// ─── WMS Dashboard Stats ────────────────────────────────
router.get('/stats', async (_req, res, next) => {
  try {
    const [totalWarehouses, inventoryItems, lowStockCount, recentMovements] = await Promise.all([
      prisma.warehouse.count({ where: { active: true } }),
      prisma.inventory.aggregate({ _sum: { quantity: true } }),
      prisma.inventory.findMany({ include: { product: true } }).then((items) =>
        items.filter((i) => i.quantity <= i.product.minStock).length
      ),
      prisma.stockMovement.count({
        where: { createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
      }),
    ]);
    res.json({
      totalWarehouses,
      totalStockUnits: inventoryItems._sum.quantity ?? 0,
      lowStockCount,
      recentMovements,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
