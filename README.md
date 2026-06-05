# CloudWear Wholesale Platform

> BTEC Unit 6 — Networking in the Cloud | Distinction Level Project

Professional cloud-based wholesale clothing management system integrating **ERP**, **CRM**, and **WMS** modules for a wholesale apparel company migrating to AWS cloud infrastructure.

## Architecture Overview

```
Internet → Route 53 (DNS) → Application Load Balancer
                              ├── Public Subnet: Frontend (ECS/EC2)
                              ├── Public Subnet: Backend API (ECS/EC2) × Auto-scaling
                              └── Private Subnet: PostgreSQL (RDS)
                                    ↑ NAT Gateway → Internet
                              VPN ← Site-to-Site → Branch Offices
```

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, TypeScript, Tailwind CSS, Vite |
| Backend | Node.js, Express, TypeScript, Prisma ORM |
| Database | PostgreSQL 16 |
| Container | Docker, Docker Compose |
| Cloud | AWS (VPC, ALB, ECS, RDS, Route53, NAT, VPN) |
| CI/CD | GitHub Actions |
| Load Testing | k6 |

## Quick Start — Docker (BTEC assignment uchun tavsiya etiladi)

> **Docker Desktop** o'rnatilgan va ochiq bo'lishi kerak.

```bash
# Barcha servislarni ishga tushirish (PostgreSQL + API + Frontend)
docker compose up --build -d

# Yoki skript orqali:
chmod +x scripts/docker-up.sh && ./scripts/docker-up.sh
```

| Xizmat | URL |
|--------|-----|
| **Sayt** | http://localhost |
| **API Health** | http://localhost:3001/api/health |
| **API Docs** | http://localhost:3001/api/docs |

**Login:** `admin@cloudwear.com` / `Admin@2026`

```bash
# Holatni ko'rish
docker compose ps

# Loglar
docker compose logs -f

# To'xtatish
docker compose down
```

Batafsil: [docs/docker-guide.md](docs/docker-guide.md)

---

## Quick Start — Local Development (Docker siz)

```bash
# 1. Faqat PostgreSQL (Docker)
docker compose up -d postgres

# 2. Backend
cd backend
cp .env.example .env
npm install
npm run setup
npm run dev

# 3. Frontend (yangi terminal)
cd frontend
npm install
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

## Project Structure

```
├── frontend/          # React SPA — ERP/CRM/WMS UI
├── backend/           # REST API + business logic
├── infrastructure/    # AWS CloudFormation templates
├── scripts/           # Load testing & deployment scripts
├── docs/              # BTEC assignment documentation
├── docker-compose.yml
└── .github/workflows/ # CI/CD pipelines
```

## BTEC Criteria Coverage

| Criteria | Evidence |
|----------|----------|
| A.P1, A.M1, A.D1 | `docs/learning-aim-a.md` + live deployment |
| A.P2, B.P3, B.P4 | Network architecture diagrams + API docs |
| C.P5, C.P6 | `infrastructure/cloudformation/` |
| C.M3, C.D2 | `scripts/load-test.js` + test results |
| D.P7, D.P8, D.M4, D.D3 | `docs/learning-aim-d.md` + optimizations |

## Deployment

See [docs/deployment-guide.md](docs/deployment-guide.md) for full AWS deployment with VPC, ALB, auto-scaling, and domain setup.

## License

Academic project — PDP University, 2026.
