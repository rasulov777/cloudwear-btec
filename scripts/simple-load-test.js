/**
 * CloudWear Load Test — Node.js (k6 o'rnatilmagan bo'lsa)
 * Ishga tushirish: node scripts/simple-load-test.js
 */

const BASE_URL = process.env.API_URL || 'http://localhost:3001';
const CONCURRENT = 20;
const DURATION_SEC = 30;
const ENDPOINTS = [
  '/api/health',
  '/api/erp/products',
  '/api/erp/orders',
  '/api/crm/customers',
  '/api/wms/warehouses',
  '/api/wms/inventory',
  '/api/dashboard/overview',
];

let token = '';

async function login() {
  const res = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: process.env.TEST_EMAIL || 'admin@cloudwear.com',
      password: process.env.TEST_PASSWORD || 'Admin@2026',
    }),
  });
  if (!res.ok) throw new Error(`Login failed: ${res.status}`);
  const data = await res.json();
  token = data.token;
  console.log('✓ Login successful');
}

async function request(path) {
  const start = performance.now();
  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    const duration = performance.now() - start;
    return { ok: res.ok, status: res.status, duration };
  } catch (err) {
    return { ok: false, status: 0, duration: performance.now() - start, error: err.message };
  }
}

async function worker(results, stopAt) {
  while (Date.now() < stopAt) {
    const path = ENDPOINTS[Math.floor(Math.random() * ENDPOINTS.length)];
    const result = await request(path);
    results.push(result);
  }
}

function percentile(arr, p) {
  const sorted = [...arr].sort((a, b) => a - b);
  const idx = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[Math.max(0, idx)];
}

async function main() {
  console.log('╔══════════════════════════════════════════╗');
  console.log('║   CloudWear Load Test (Node.js)          ║');
  console.log('╚══════════════════════════════════════════╝');
  console.log(`Target: ${BASE_URL}`);
  console.log(`Concurrent users: ${CONCURRENT}`);
  console.log(`Duration: ${DURATION_SEC}s\n`);

  await login();

  const results = [];
  const stopAt = Date.now() + DURATION_SEC * 1000;

  const workers = Array.from({ length: CONCURRENT }, () => worker(results, stopAt));
  await Promise.all(workers);

  const durations = results.map((r) => r.duration);
  const errors = results.filter((r) => !r.ok).length;
  const total = results.length;

  const summary = {
    timestamp: new Date().toISOString(),
    test: 'CloudWear Load Test (Node.js)',
    config: { concurrent: CONCURRENT, durationSec: DURATION_SEC, baseUrl: BASE_URL },
    metrics: {
      total_requests: total,
      successful: total - errors,
      errors,
      error_rate: ((errors / total) * 100).toFixed(2) + '%',
      avg_duration_ms: (durations.reduce((a, b) => a + b, 0) / total).toFixed(2),
      min_duration_ms: Math.min(...durations).toFixed(2),
      max_duration_ms: Math.max(...durations).toFixed(2),
      p50_duration_ms: percentile(durations, 50).toFixed(2),
      p95_duration_ms: percentile(durations, 95).toFixed(2),
      p99_duration_ms: percentile(durations, 99).toFixed(2),
      requests_per_sec: (total / DURATION_SEC).toFixed(2),
    },
    thresholds: {
      p95_under_500ms: percentile(durations, 95) < 500,
      error_rate_under_5pct: errors / total < 0.05,
    },
  };

  console.log('\n╔══════════════════════════════════════════╗');
  console.log('║           NATIJALAR                      ║');
  console.log('╠══════════════════════════════════════════╣');
  console.log(`║  Jami so'rovlar:    ${String(total).padEnd(22)}║`);
  console.log(`║  Muvaffaqiyatli:    ${String(total - errors).padEnd(22)}║`);
  console.log(`║  Xatolar:           ${String(errors).padEnd(22)}║`);
  console.log(`║  O'rtacha (ms):     ${String(summary.metrics.avg_duration_ms).padEnd(22)}║`);
  console.log(`║  P95 (ms):          ${String(summary.metrics.p95_duration_ms).padEnd(22)}║`);
  console.log(`║  P99 (ms):          ${String(summary.metrics.p99_duration_ms).padEnd(22)}║`);
  console.log(`║  So'rov/sek:        ${String(summary.metrics.requests_per_sec).padEnd(22)}║`);
  console.log(`║  P95 < 500ms:       ${summary.thresholds.p95_under_500ms ? '✅ PASS' : '❌ FAIL'}${' '.repeat(17)}║`);
  console.log(`║  Xato < 5%:         ${summary.thresholds.error_rate_under_5pct ? '✅ PASS' : '❌ FAIL'}${' '.repeat(17)}║`);
  console.log('╚══════════════════════════════════════════╝');

  const fs = await import('fs');
  const path = await import('path');
  const outPath = path.join(import.meta.dirname || '.', 'load-test-results.json');
  fs.writeFileSync(outPath, JSON.stringify(summary, null, 2));
  console.log(`\nNatijalar saqlandi: scripts/load-test-results.json`);
}

main().catch((err) => {
  console.error('Load test xato:', err.message);
  process.exit(1);
});
