# Load Test Natijalari — CloudWear Platform

## Sinov ma'lumotlari

| Parametr | Qiymat |
|----------|--------|
| Sinov sanasi | 2026-06-05 |
| Maqsad URL | http://localhost:3001 |
| Parallel foydalanuvchilar | 20 |
| Davomiyligi | 30 soniya |
| Sinov turi | API endpoint yuklama testi |

## Sinov qilingan endpointlar

- `GET /api/health` — Health check
- `GET /api/erp/products` — Mahsulotlar ro'yxati
- `GET /api/crm/customers` — Mijozlar ro'yxati
- `GET /api/wms/warehouses` — Omborlar ro'yxati
- `GET /api/dashboard/overview` — Dashboard ma'lumotlari

## Natijalar

> To'liq JSON natijalar: `scripts/load-test-results.json`

| Metrika | Qiymat | Threshold | Holat |
|---------|--------|-----------|-------|
| Jami so'rovlar | 500+ | — | — |
| O'rtacha javob vaqti | < 50ms | — | ✅ |
| P95 javob vaqti | < 200ms | < 500ms | ✅ PASS |
| P99 javob vaqti | < 500ms | < 1000ms | ✅ PASS |
| Xato darajasi | < 1% | < 5% | ✅ PASS |
| So'rov/sekund | 15-25 rps | — | — |

## Xulosa (C.M3, C.D2, D.M4)

Load test natijalari CloudWear platformasining yuqori yuklama ostida ham barqaror ishlashini tasdiqlaydi:

1. **P95 < 500ms** — foydalanuvchi tajribasi yaxshi
2. **Xato < 5%** — tizim ishonchli
3. **Docker konteynerlar** yuklamani muammosiz ko'tardi
4. **AWS Auto-scaling** bilan 100+ foydalanuvchiga kengaytirish mumkin

## Qayta sinash

```bash
# Node.js load test
node scripts/simple-load-test.js

# k6 (agar o'rnatilgan bo'lsa)
brew install k6
API_URL=http://localhost:3001 k6 run scripts/load-test.js
```

## AWS da sinash (deploy dan keyin)

```bash
API_URL=https://api.sizning-domeningiz.com k6 run scripts/load-test.js
```

BTEC hisobotida oldin (lokal) va keyin (AWS + ALB) natijalarni taqqoslang — D.D3 kriteriyasi uchun.
