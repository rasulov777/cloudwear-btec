import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: 'Validation failed',
      details: err.errors.map((e) => ({ field: e.path.join('.'), message: e.message })),
    });
  }

  console.error('[Error]', err);

  const isDev = process.env.NODE_ENV !== 'production';
  const message =
    err.message?.includes('Prisma') || err.message?.includes('database')
      ? 'Database is not ready. Run: cd backend && npx prisma db push && npm run seed'
      : 'Internal server error';

  res.status(500).json({
    error: isDev ? message : 'Internal server error',
    ...(isDev && { detail: err.message }),
  });
}
