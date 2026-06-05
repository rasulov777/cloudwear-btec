import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import os from 'os';

import authRoutes from './routes/auth';
import erpRoutes from './routes/erp';
import crmRoutes from './routes/crm';
import wmsRoutes from './routes/wms';
import dashboardRoutes from './routes/dashboard';
import { errorHandler } from './middleware/errorHandler';

const app = express();
const PORT = parseInt(process.env.PORT || '3001', 10);

app.use(helmet());
const corsOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((o) => o.trim())
  : '*';
app.use(cors({ origin: corsOrigins, credentials: true }));
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 500 });
app.use('/api/', limiter);

const startTime = Date.now();

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'healthy',
    service: 'CloudWear Wholesale API',
    version: '1.0.0',
    uptime: Math.floor((Date.now() - startTime) / 1000),
    hostname: os.hostname(),
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

app.get('/api/docs', (_req, res) => {
  res.json({
    title: 'CloudWear Wholesale API Documentation',
    version: '1.0.0',
    description: 'REST API for ERP, CRM, and WMS modules',
    baseUrl: '/api',
    endpoints: {
      auth: {
        'POST /api/auth/login': 'Authenticate user',
        'GET /api/auth/me': 'Get current user (requires token)',
      },
      erp: {
        'GET /api/erp/products': 'List all products',
        'POST /api/erp/products': 'Create product (Admin/Manager)',
        'GET /api/erp/suppliers': 'List suppliers',
        'GET /api/erp/orders': 'List orders',
        'POST /api/erp/orders': 'Create order',
        'PATCH /api/erp/orders/:id/status': 'Update order status',
        'GET /api/erp/stats': 'ERP dashboard statistics',
      },
      crm: {
        'GET /api/crm/customers': 'List customers',
        'POST /api/crm/customers': 'Create customer',
        'GET /api/crm/leads': 'List leads',
        'POST /api/crm/leads': 'Create lead',
        'POST /api/crm/interactions': 'Log customer interaction',
        'GET /api/crm/stats': 'CRM dashboard statistics',
      },
      wms: {
        'GET /api/wms/warehouses': 'List warehouses',
        'GET /api/wms/inventory': 'List inventory',
        'GET /api/wms/inventory/low-stock': 'Low stock alerts',
        'POST /api/wms/movements': 'Record stock movement',
        'GET /api/wms/stats': 'WMS dashboard statistics',
      },
      dashboard: {
        'GET /api/dashboard/overview': 'Unified dashboard overview',
      },
    },
    authentication: 'Bearer token in Authorization header',
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/erp', erpRoutes);
app.use('/api/crm', crmRoutes);
app.use('/api/wms', wmsRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.use(errorHandler);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`CloudWear API running on port ${PORT}`);
  console.log(`Health: http://localhost:${PORT}/api/health`);
  console.log(`Docs:   http://localhost:${PORT}/api/docs`);
});

export default app;
