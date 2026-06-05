import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

const errorRate = new Rate('errors');
const apiDuration = new Trend('api_duration');

const BASE_URL = __ENV.API_URL || 'http://localhost:3001';

export const options = {
  stages: [
    { duration: '30s', target: 10 },   // Ramp up to 10 users
    { duration: '1m', target: 50 },    // Ramp up to 50 users
    { duration: '2m', target: 100 },   // Peak load: 100 users
    { duration: '1m', target: 50 },    // Scale down
    { duration: '30s', target: 0 },    // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],  // 95% requests under 500ms
    errors: ['rate<0.05'],             // Error rate under 5%
    api_duration: ['p(99)<1000'],      // 99% API calls under 1s
  },
};

let authToken = '';

export function setup() {
  const loginRes = http.post(
    `${BASE_URL}/api/auth/login`,
    JSON.stringify({ email: 'admin@cloudwear.com', password: 'Admin@2026' }),
    { headers: { 'Content-Type': 'application/json' } }
  );

  if (loginRes.status === 200) {
    return { token: loginRes.json('token') };
  }
  console.warn('Login failed during setup, running unauthenticated tests');
  return { token: '' };
}

export default function (data) {
  const headers = {
    'Content-Type': 'application/json',
    ...(data.token ? { Authorization: `Bearer ${data.token}` } : {}),
  };

  const endpoints = [
  { method: 'GET', url: '/api/health' },
  { method: 'GET', url: '/api/dashboard/overview' },
  { method: 'GET', url: '/api/erp/products' },
  { method: 'GET', url: '/api/erp/orders' },
  { method: 'GET', url: '/api/crm/customers' },
  { method: 'GET', url: '/api/wms/warehouses' },
  { method: 'GET', url: '/api/wms/inventory' },
  ];

  const endpoint = endpoints[Math.floor(Math.random() * endpoints.length)];
  const res = http.get(`${BASE_URL}${endpoint.url}`, { headers });

  const success = check(res, {
    'status is 200': (r) => r.status === 200,
    'response time < 500ms': (r) => r.timings.duration < 500,
  });

  errorRate.add(!success);
  apiDuration.add(res.timings.duration);

  sleep(Math.random() * 2 + 0.5);
}

export function handleSummary(data) {
  const summary = {
    timestamp: new Date().toISOString(),
    test: 'CloudWear Load Test',
    metrics: {
      total_requests: data.metrics.http_reqs?.values?.count || 0,
      avg_duration_ms: data.metrics.http_req_duration?.values?.avg?.toFixed(2) || 0,
      p95_duration_ms: data.metrics.http_req_duration?.values?.['p(95)']?.toFixed(2) || 0,
      p99_duration_ms: data.metrics.http_req_duration?.values?.['p(99)']?.toFixed(2) || 0,
      error_rate: ((data.metrics.errors?.values?.rate || 0) * 100).toFixed(2) + '%',
      max_vus: data.metrics.vus_max?.values?.max || 0,
    },
    thresholds_passed: Object.entries(data.thresholds || {})
      .filter(([, v]) => v.ok)
      .map(([k]) => k),
    thresholds_failed: Object.entries(data.thresholds || {})
      .filter(([, v]) => !v.ok)
      .map(([k]) => k),
  };

  return {
    'scripts/load-test-results.json': JSON.stringify(summary, null, 2),
    stdout: textSummary(data),
  };
}

function textSummary(data) {
  return `
╔══════════════════════════════════════════════════╗
║       CloudWear Load Test Results                ║
╠══════════════════════════════════════════════════╣
║  Total Requests:  ${String(data.metrics.http_reqs?.values?.count || 0).padEnd(28)}║
║  Avg Duration:    ${String((data.metrics.http_req_duration?.values?.avg || 0).toFixed(2) + 'ms').padEnd(28)}║
║  P95 Duration:    ${String((data.metrics.http_req_duration?.values?.['p(95)'] || 0).toFixed(2) + 'ms').padEnd(28)}║
║  Error Rate:      ${String(((data.metrics.errors?.values?.rate || 0) * 100).toFixed(2) + '%').padEnd(28)}║
║  Max VUs:         ${String(data.metrics.vus_max?.values?.max || 0).padEnd(28)}║
╚══════════════════════════════════════════════════╝
`;
}
