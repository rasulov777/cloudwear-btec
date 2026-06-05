import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { authenticate, authorize } from '../middleware/auth';
import { LeadStatus } from '@prisma/client';

const router = Router();
router.use(authenticate);

// ─── Customers ──────────────────────────────────────────
router.get('/customers', async (req, res, next) => {
  try {
    const search = req.query.search as string | undefined;
    const customers = await prisma.customer.findMany({
      where: search
        ? {
            OR: [
              { companyName: { contains: search, mode: 'insensitive' } },
              { contactName: { contains: search, mode: 'insensitive' } },
              { email: { contains: search, mode: 'insensitive' } },
            ],
          }
        : { active: true },
      include: { _count: { select: { orders: true, interactions: true } } },
      orderBy: { companyName: 'asc' },
    });
    res.json(customers);
  } catch (err) {
    next(err);
  }
});

router.post('/customers', authorize('ADMIN', 'MANAGER', 'SALES_REP'), async (req, res, next) => {
  try {
    const schema = z.object({
      companyName: z.string().min(1),
      contactName: z.string().min(1),
      email: z.string().email(),
      phone: z.string().min(1),
      address: z.string().min(1),
      city: z.string().min(1),
      country: z.string().default('Uzbekistan'),
      tier: z.enum(['Standard', 'Premium', 'Enterprise']).default('Standard'),
      creditLimit: z.number().positive().default(50000),
    });
    const customer = await prisma.customer.create({ data: schema.parse(req.body) });
    res.status(201).json(customer);
  } catch (err) {
    next(err);
  }
});

router.get('/customers/:id', async (req, res, next) => {
  try {
    const customer = await prisma.customer.findUnique({
      where: { id: req.params.id as string },
      include: {
        orders: { orderBy: { createdAt: 'desc' }, take: 10 },
        interactions: { include: { user: { select: { firstName: true, lastName: true } } }, orderBy: { createdAt: 'desc' } },
      },
    });
    if (!customer) return res.status(404).json({ error: 'Customer not found' });
    res.json(customer);
  } catch (err) {
    next(err);
  }
});

// ─── Leads ──────────────────────────────────────────────
router.get('/leads', async (req, res, next) => {
  try {
    const status = req.query.status as LeadStatus | undefined;
    const leads = await prisma.lead.findMany({
      where: status ? { status } : undefined,
      orderBy: { createdAt: 'desc' },
    });
    res.json(leads);
  } catch (err) {
    next(err);
  }
});

router.post('/leads', authorize('ADMIN', 'MANAGER', 'SALES_REP'), async (req, res, next) => {
  try {
    const schema = z.object({
      companyName: z.string().min(1),
      contactName: z.string().min(1),
      email: z.string().email(),
      phone: z.string().optional(),
      source: z.string().default('Website'),
      value: z.number().positive().optional(),
      notes: z.string().optional(),
    });
    const lead = await prisma.lead.create({ data: schema.parse(req.body) });
    res.status(201).json(lead);
  } catch (err) {
    next(err);
  }
});

router.patch('/leads/:id/status', async (req, res, next) => {
  try {
    const schema = z.object({ status: z.nativeEnum(LeadStatus) });
    const lead = await prisma.lead.update({
      where: { id: req.params.id as string },
      data: schema.parse(req.body),
    });
    res.json(lead);
  } catch (err) {
    next(err);
  }
});

// ─── Interactions ───────────────────────────────────────
router.post('/interactions', async (req, res, next) => {
  try {
    const schema = z.object({
      customerId: z.string(),
      type: z.enum(['Call', 'Email', 'Meeting', 'Note']),
      subject: z.string().min(1),
      notes: z.string().min(1),
    });
    const interaction = await prisma.interaction.create({
      data: { ...schema.parse(req.body), userId: req.user!.userId },
      include: { customer: true, user: { select: { firstName: true, lastName: true } } },
    });
    res.status(201).json(interaction);
  } catch (err) {
    next(err);
  }
});

// ─── CRM Dashboard Stats ────────────────────────────────
router.get('/stats', async (_req, res, next) => {
  try {
    const [totalCustomers, totalLeads, newLeads, wonLeads] = await Promise.all([
      prisma.customer.count({ where: { active: true } }),
      prisma.lead.count(),
      prisma.lead.count({ where: { status: 'NEW' } }),
      prisma.lead.count({ where: { status: 'WON' } }),
    ]);
    res.json({ totalCustomers, totalLeads, newLeads, wonLeads });
  } catch (err) {
    next(err);
  }
});

export default router;
