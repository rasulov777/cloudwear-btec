#!/bin/sh
set -e

echo "==> Applying database migrations..."
npx prisma migrate deploy

echo "==> Seeding database (first deploy)..."
npx tsx prisma/seed.ts 2>/dev/null || echo "Seed skipped (data exists)"

echo "==> Starting CloudWear API..."
exec node dist/index.js
