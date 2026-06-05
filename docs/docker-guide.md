# Docker — BTEC Assignment Qo'llanmasi

## Nima uchun Docker kerak?

BTEC Unit 6 assignmentida quyidagilar talab qilinadi:

| Talab | Docker orqali qanday bajariladi |
|-------|--------------------------------|
| **Konteynerizatsiya** (D criteria) | Frontend, Backend, PostgreSQL alohida konteynerlarda |
| **Bulutga joylashtirish** | Docker image → AWS ECR → ECS |
| **CI/CD pipeline** | GitHub Actions Docker build qiladi |
| **Microservices arxitektura** | 3 ta alohida servis (web, api, db) |

---

## 1-qadam: Docker Desktop o'rnatish

1. Yuklab oling: https://www.docker.com/products/docker-desktop/
2. **Docker Desktop** ni o'rnating va **oching** (menubar da kit ikonasi ko'rinishi kerak)
3. Terminalda tekshiring:

```bash
docker --version
docker compose version
```

---

## 2-qadam: Loyihani ishga tushirish

```bash
cd "Networking"
chmod +x scripts/docker-up.sh
./scripts/docker-up.sh
```

Yoki qo'lda:

```bash
docker compose up --build -d
```

---

## 3-qadam: Tekshirish

| URL | Natija |
|-----|--------|
| http://localhost | Login sahifasi |
| http://localhost:3001/api/health | `{"status":"healthy"}` |
| http://localhost:3001/api/docs | API hujjatlari |

**Login:** `admin@cloudwear.com` / `Admin@2026`

---

## Docker arxitekturasi (hisobot uchun)

```
┌─────────────────────────────────────────────────────────┐
│              Docker Network: cloudwear-network           │
│                                                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │  frontend    │  │   backend    │  │   postgres   │  │
│  │  (Nginx)     │  │  (Node.js)   │  │  (DB)        │  │
│  │  Port: 80    │  │  Port: 3001  │  │  Port: 5432  │  │
│  │  React SPA   │──│  Express API │──│  PostgreSQL  │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
│         │                  │                  │          │
└─────────┼──────────────────┼──────────────────┼──────────┘
          │                  │                  │
     localhost:80      localhost:3001     localhost:5433
```

---

## BTEC hisobot uchun screenshotlar

Quyidagi buyruqlarning natijasini screenshot qiling:

```bash
# 1. Barcha konteynerlar
docker compose ps

# 2. Docker imagelar
docker images | grep cloudwear

# 3. Tarmoq
docker network inspect cloudwear-network

# 4. Backend loglari
docker compose logs backend --tail 20

# 5. Health check
curl http://localhost:3001/api/health
```

---

## Muammolarni hal qilish

### Port band (5432 yoki 80)
```bash
# Mahalliy PostgreSQL to'xtatish (agar bor bo'lsa)
# Docker 5433 portidan foydalanadi — to'qnashmaydi

# 80-port band bo'lsa docker-compose.yml da:
# "8080:80" qilib o'zgartiring → http://localhost:8080
```

### Konteyner ishlamayapti
```bash
docker compose logs -f
docker compose down -v   # volumes bilan tozalash
docker compose up --build -d
```

### Login xatosi
```bash
docker compose restart db-init
docker compose restart backend
```

---

## AWS ga deploy (keyingi qadam)

Docker imagelar AWS ECR ga yuklanadi → ECS da ishlaydi.
Batafsil: [deployment-guide.md](./deployment-guide.md)
