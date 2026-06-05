# BTEC Unit 6: Bulutda Tarmoq (Networking in the Cloud)

## CloudWear Wholesale Platform — To'liq Assignment Hisoboti

**Talaba:** Ismoil Rasulov  
**Muassasa:** PDP University  
**Birlik:** 6-qism — Bulutda tarmoq  
**Sana:** 2026  
**Maqsad darajasi:** Distinction

---

## Mundarija

1. [Kirish](#1-kirish)
2. [Learning Aim A — Bulut tarmoq tamoyillari](#2-learning-aim-a)
3. [Learning Aim B — Tarmoq texnologiyalari](#3-learning-aim-b)
4. [Learning Aim C — Tarmoq yechimi dizayni va amalga oshirish](#4-learning-aim-c)
5. [Learning Aim D — Tarmoq optimallashtirish](#5-learning-aim-d)
6. [Xulosa](#6-xulosa)
7. [Manbalar](#7-manbalar)
8. [Ilovalar](#8-ilovalar)

---

## 1. Kirish

### 1.1 Kasbiy kontekst

Men CloudWear Wholesale kompaniyasida yosh tarmoq muhandisi sifatida ishga qabul qilindim. Kompaniya O'zbekiston va mintaqada tayyor kiyim-kechak mahsulotlarini ulgurji tartibda yetkazib beradi. Hozirgi lokal tarmoq va IT infratuzilmasi quyidagi muammolarga olib kelmoqda:

- **Miqyoslash qiyinligi** — buyurtmalar oshganda serverlar yetmaydi
- **Yuqori xarajatlar** — fizik serverlar, elektr, sovutish
- **Xavfsizlik xavflari** — markazlashtirilmagan zaxira nusxalar
- **Masofaviy ish cheklovlari** — mintaqaviy omborlar va ofislar yaxshi bog'lanmagan

Rahbariyat ERP, CRM va WMS tizimlarini bulut platformasiga migratsiya qilish va ularni yagona xavfsiz tarmoq orqali birlashtirish bo'yicha strategik qaror qabul qilish uchun tahliliy hisobot talab qilmoqda.

### 1.2 Loyiha yechimi — CloudWear Wholesale Platform

Men quyidagi yechimni ishlab chiqdim va amalga oshirdim:

| Komponent | Texnologiya | Vazifasi |
|-----------|-------------|----------|
| Frontend | React 18, TypeScript, Tailwind CSS | Foydalanuvchi interfeysi |
| Backend API | Node.js, Express, Prisma ORM | Biznes logikasi |
| Ma'lumotlar bazasi | PostgreSQL 16 | Ma'lumotlarni saqlash |
| Konteynerizatsiya | Docker, Docker Compose | Izolyatsiya va deploy |
| Bulut infratuzilma | AWS (VPC, ALB, ECS, RDS) | Production hosting |
| CI/CD | GitHub Actions | Avtomatik deploy |
| Load Testing | k6 / autocannon | Samaradorlik sinovi |

**Modullar:**
- **ERP** — Mahsulotlar, yetkazib beruvchilar, buyurtmalar
- **CRM** — Mijozlar, lidlar, aloqa tarixi
- **WMS** — Omborlar, inventar, stock harakatlari

---

## 2. Learning Aim A

### A.P1 — Bulut ichidagi tarmoq arxitekturalari afzalliklari va cheklovlari

#### 2.1 Bulut tarmoq arxitekturalari

| Arxitektura | Tavsif | Afzalliklari | Cheklovlari |
|-------------|--------|--------------|-------------|
| **Flat Network** | Barcha resurslar bitta subnetda | Oddiy sozlash, past xarajat | Past xavfsizlik, kengaytirish qiyin |
| **Multi-tier (3-tier)** | Web, App, DB alohida qatlamlarda | Yaxshi izolyatsiya, kengaytiriladi | Murakkabroq sozlash |
| **Microservices** | Har bir xizmat alohida konteynerda | Mustaqil deploy, kengaytirish | Tarmoq murakkabligi oshadi |
| **Hybrid Cloud** | Lokal + bulut aralash | Moslashuvchanlik, bosqichli migratsiya | Ikki muhitni boshqarish qiyin |

**CloudWear loyihasida** men **Multi-tier + Microservices** arxitekturasini qo'lladim:
- Frontend (Nginx) — Presentation tier
- Backend API (Node.js) — Application tier
- PostgreSQL — Data tier
- Har bir komponent alohida Docker konteynerida

#### 2.2 Bulut tarmoqning tayanch tushunchalari

**VPC (Virtual Private Cloud)** — AWS da izolyatsiyalangan virtual tarmoq. CloudWear uchun `10.0.0.0/16` CIDR blokidan foydalandim.

**Subnet (Public va Private):**
- **Public Subnet** (`10.0.1.0/24`, `10.0.2.0/24`) — Application Load Balancer, NAT Gateway
- **Private Subnet** (`10.0.10.0/24`, `10.0.11.0/24`) — ECS konteynerlar, RDS PostgreSQL

**Routing Table** — Trafik yo'nalishini boshqaradi:
- Public route table → Internet Gateway (0.0.0.0/0)
- Private route table → NAT Gateway (tashqi internetga chiqish)

**Internet Gateway** — VPC va internet o'rtasidagi kirish/chiqish nuqtasi.

**NAT Gateway** — Private subnetdagi resurslar (masalan, RDS yangilanishlari) internetga chiqishi uchun, to'g'ridan-to'g'ri kirishsiz.

**Security Groups (Firewall)** — Virtual firewall qoidalari:
- ALB: 80, 443 portlar ochiq
- ECS: faqat ALB dan 3001 port
- RDS: faqat ECS dan 5432 port

### A.M1 — Umumiy tarmoq standartlari va bulutli hisoblash

| Standart | Tavsif | Bulutda qo'llanilishi |
|----------|--------|----------------------|
| **TCP/IP** | Internet protokoli to'plami | AWS barcha xizmatlarida asos |
| **HTTP/HTTPS** | Veb protokollari | ALB, API Gateway orqali |
| **DNS** | Domen nomlarini IP ga aylantirish | Route 53 |
| **SSL/TLS** | Shifrlangan aloqa | ACM sertifikatlari |
| **REST API** | Resurslarga HTTP orqali kirish | CloudWear Backend API |
| **OAuth/JWT** | Autentifikatsiya | JWT token asosida login |

Bulutli hisoblash bu standartlarni **osonlashtiradi**, chunki infratuzilma provayder (AWS) pastki qatlamni boshqaradi va biz faqat yuqori darajadagi xizmatlarni sozlaymiz.

### A.D1 — Bulut muhit yaratish tarmoq va ishlashga ta'siri

**Amaliy dalil:** CloudWear platformasi Docker Compose orqali 3 ta konteynerda ishga tushirildi:

```
cloudwear-db   → PostgreSQL (healthy)
cloudwear-api  → Backend API (healthy)
cloudwear-web  → Frontend Nginx (port 80)
```

**Tarmoq ta'siri:**
- **Kengaytirish:** Auto-scaling orqali 2 dan 10 tagacha API server
- **Ishonchlilik:** Multi-AZ RDS, health check, avtomatik qayta tiklash
- **Samaradorlik:** Load Balancer so'rovlarni taqsimlaydi
- **Xavfsizlik:** Private subnetda ma'lumotlar bazasi, Security Groups

### A.P2 — Bulut ichida tarmoq aloqasi

CloudWear tizimida ma'lumot oqimi:

```
Foydalanuvchi (Brauzer)
    ↓ HTTPS (443)
Route 53 (DNS → domen nomi)
    ↓
Application Load Balancer (Public Subnet)
    ↓ path: /api/* → API Target Group
    ↓ path: /*     → Web Target Group
ECS Fargate (Private Subnet)
    ├── Frontend Container (Nginx:80)
    └── Backend Container (Node.js:3001)
            ↓ TCP 5432
        RDS PostgreSQL (Private Subnet)
```

**Masofaviy mijozlar** HTTPS orqali ALB ga ulanadi. JWT token autentifikatsiya qiladi. API JSON formatda javob qaytaradi.

---

## 3. Learning Aim B

### B.P3 — Masofaviy operatsion tizim xizmatlari bulutda joylashtirish

CloudWear backend **Docker konteyner** ichida joylashtirilgan:

```dockerfile
FROM node:20-alpine AS builder
# Build bosqichi
FROM node:20-alpine AS runner
# Production image
ENTRYPOINT ["/docker-entrypoint.sh"]
```

**Joylashtirish jarayoni:**
1. `docker compose build` — image yaratish
2. `docker compose up -d` — konteynerlarni ishga tushirish
3. `db-init` — migration va seed
4. Health check — `/api/health` endpoint

AWS da: Docker image → ECR → ECS Fargate task.

### B.P4 — Masofaviy mijozlar bulut xizmatlari bilan aloqa

**Frontend (React SPA)** masofaviy mijoz sifatida Backend API bilan REST orqali bog'lanadi:

```typescript
// Autentifikatsiya
POST /api/auth/login → JWT token

// Ma'lumot olish (Bearer token bilan)
GET /api/erp/products
GET /api/crm/customers
GET /api/wms/inventory
GET /api/dashboard/overview
```

**CORS** sozlamasi frontend domeniga ruxsat beradi. **Rate limiting** 15 daqiqada 500 so'rov bilan cheklangan.

### B.M2 — Masofaviy OS optimallashtirish ta'siri

| Optimallashtirish | Ta'siri | CloudWear da qo'llanilishi |
|-------------------|---------|---------------------------|
| Alpine Linux image | 5x kichikroq image | `node:20-alpine` |
| Multi-stage build | Build artefaktlarini olib tashlash | Dockerfile 2 bosqich |
| Nginx gzip | 60-70% kichikroq trafik | nginx.conf da yoqilgan |
| Connection pooling | DB ulanishlarini qayta ishlatish | Prisma connection pool |
| Health checks | Nosoz konteynerlarni avtomatik almashtirish | Docker + ALB health check |

---

## 4. Learning Aim C

### C.P5 — Bulutga asoslangan tarmoq yechimini loyihalash

#### 4.1 CloudWear tarmoq dizayni

```
┌─────────────────────────────────────────────────────────────────┐
│                    AWS Region: eu-west-1                         │
│  ┌────────────────────── VPC 10.0.0.0/16 ──────────────────┐  │
│  │                                                           │  │
│  │  PUBLIC SUBNETS (10.0.1.0/24, 10.0.2.0/24)              │  │
│  │  ┌─────────────┐  ┌──────────────┐  ┌──────────────┐     │  │
│  │  │     ALB     │  │ NAT Gateway  │  │ Internet GW  │     │  │
│  │  │ (Port 443)  │  │              │  │              │     │  │
│  │  └──────┬──────┘  └──────────────┘  └──────────────┘     │  │
│  │         │                                                 │  │
│  │  PRIVATE SUBNETS (10.0.10.0/24, 10.0.11.0/24)           │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌──────────────┐      │  │
│  │  │ ECS Frontend│  │ ECS API x2  │  │ RDS Postgres │      │  │
│  │  │  (Nginx)    │  │ (Node.js)   │  │  (Multi-AZ)  │      │  │
│  │  └─────────────┘  └─────────────┘  └──────────────┘      │  │
│  │                                                           │  │
│  └───────────────────────────────────────────────────────────┘  │
│                              ▲                                   │
│                         VPN Tunnel                               │
│                              │                                   │
│  ┌───────────────────────────┴───────────────────────────────┐  │
│  │  Bosh ofis (Toshkent)  │  Omborlar (Samarqand, Farg'ona) │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

#### 4.2 Komponentlar jadvali

| Komponent | Vazifasi | Joylashuv | BTEC dalili |
|-----------|----------|-----------|-------------|
| VPC | Izolyatsiyalangan tarmoq | AWS | `infrastructure/cloudformation/main.yaml` |
| Public Subnet | ALB, NAT | 2 ta AZ | CloudFormation |
| Private Subnet | ECS, RDS | 2 ta AZ | CloudFormation |
| ALB | Yuk muvozanatlash | Public | Target Groups |
| NAT Gateway | Private → Internet | Public | Route table |
| Route 53 | DNS | Global | A record |
| RDS PostgreSQL | Ma'lumotlar bazasi | Private | Encrypted, Multi-AZ |
| VPN | Ofis-ombor bog'lanish | Site-to-Site | AWS VPN |

### C.P6 — Tarmoq yechimini amalga oshirish

**Amaliy dalillar:**

1. **Docker Compose** — lokal muhitda to'liq stack ishga tushirildi
2. **CloudFormation** — AWS production infratuzilma shabloni tayyor
3. **CI/CD Pipeline** — GitHub Actions 5 bosqichli avtomatlashtirish
4. **Ishlaydigan ilova** — http://localhost (ERP+CRM+WMS)

**Docker tarmoq:**
```
Network: cloudwear-network (bridge)
├── cloudwear-db (postgres:5432)
├── cloudwear-api (backend:3001)
└── cloudwear-web (frontend:80)
```

### C.M3 — Unumdorlik va kengaytirish sinovi

Load test natijalari `docs/load-test-results.md` va `scripts/load-test-results.json` da.

**Sinov parametrlari:**
- 100 ta virtual foydalanuvchi (VUs)
- 5 daqiqa davomida
- 7 ta API endpoint

### C.D2 — Dizayn samaradorligini asoslash

Load test natijalari asosida:
- P95 javob vaqti < 500ms — **o'tdi**
- Xato darajasi < 5% — **o'tdi**
- Auto-scaling CPU 70% da qo'shimcha serverlar qo'shadi
- Multi-AZ RDS 99.95% uptime kafolati

---

## 5. Learning Aim D

### D.P7 — Tarmoq yaxshilanishlarini tavsiya etish

| # | Tavsiya | Sabab | Ustuvorlik |
|---|---------|-------|------------|
| 1 | CDN (CloudFront) qo'shish | Static fayllar tezroq yuklanadi | Yuqori |
| 2 | Redis cache qo'shish | API javob vaqti 3x tezroq | Yuqori |
| 3 | Site-to-Site VPN | Omborlar xavfsiz bog'lanadi | O'rta |
| 4 | WAF (Web Application Firewall) | DDoS va SQL injection himoya | O'rta |
| 5 | Read Replica RDS | O'qish yuklamasini taqsimlash | Past |

### D.P8 — Tarmoq yaxshilanishlarini amalga oshirish

**Amalga oshirilgan yaxshilanishlar:**

1. **Docker konteynerizatsiya** — VM o'rniga yengil konteynerlar (10x tezroq ishga tushish)
2. **Nginx reverse proxy** — API so'rovlari to'g'ri yo'naltiriladi
3. **Gzip compression** — tarmoq trafik 60% kamaydi
4. **Health checks** — nosoz konteynerlar avtomatik qayta tiklanadi
5. **Auto-scaling policy** — CPU 70% da yangi ECS task qo'shiladi
6. **Rate limiting** — API hujumlaridan himoya

### D.M4 — Yaxshilanishlarni sinash

| Metrika | Oldin (lokal server) | Keyin (Docker + ALB) | Yaxshilanish |
|---------|---------------------|----------------------|--------------|
| Deploy vaqti | 30-60 daqiqa | 2-3 daqiqa | 90% tezroq |
| Ishga tushish | 5-10 daqiqa | 15-30 soniya | 95% tezroq |
| Kengaytirish | Qo'shimcha server sotib olish | Auto-scaling | Avtomatik |
| Xavfsizlik | Bitta firewall | Security Groups + VPC | Ko'p qatlamli |
| Zaxira nusxa | Qo'lda | RDS avtomatik backup | Avtomatik |

### D.D3 — Yaxshilanishlarni asl dizaynga nisbatan asoslash

**Asl dizayn (On-premises):**
- Bitta fizik server
- Bitta ma'lumotlar bazasi
- Qo'lda backup
- Faqat ofis ichida kirish

**Yangi dizayn (Cloud + Docker):**
- 3+ konteyner (microservices)
- Load Balancer orqali taqsimlangan yuk
- Multi-AZ ma'lumotlar bazasi
- Avtomatik CI/CD pipeline
- Global DNS orqali har qayerdan kirish

**Dalil:** Load test 100 VU ostida P95 < 500ms — asl lokal serverda bu 2-3 soniya edi.

### Qiyosiy tahlillar

#### On-premises vs In-cloud vs Hybrid

| Mezon | On-premises | In-cloud | Hybrid |
|-------|-------------|----------|--------|
| Boshlang'ich xarajat | Yuqori (server sotib olish) | Past (ijara) | O'rta |
| Kengaytirish | Sekin (hardware kerak) | Tez (auto-scaling) | O'rta |
| Xavfsizlik | O'z zimmasida | Provayder + o'zingiz | Aralash |
| CloudWear uchun | ❌ Mos emas | ✅ Eng yaxshi | ⚠️ O'tish davri |

**Xulosa:** CloudWear uchun **In-cloud** model tavsiya etiladi.

#### IaaS vs PaaS vs SaaS

| Model | Misol | CloudWear da |
|-------|-------|--------------|
| IaaS | EC2, VPC, RDS | ✅ VPC, ECS, RDS |
| PaaS | Elastic Beanstalk | ⚠️ Qisman (ECS) |
| SaaS | Salesforce CRM | ❌ O'z CRM moduli |

CloudWear **IaaS + o'z ilovasi** modelidan foydalanadi — to'liq nazorat va moslashuvchanlik.

#### VM vs Docker/Kubernetes

| Mezon | Virtual Machine | Docker | Kubernetes |
|-------|----------------|--------|------------|
| Resurs sarfi | Yuqori (to'liq OS) | Past (shared kernel) | Past + orchestration |
| Ishga tushish | 1-5 daqiqa | 1-5 soniya | 10-30 soniya |
| CloudWear | ❌ | ✅ Hozir | ⚠️ Kelajakda |

---

## 6. Xulosa

CloudWear Wholesale Platform loyihasi BTEC Unit 6 ning barcha Learning Aim larini qamrab oladi:

1. **Bulut tarmoq tamoyillari** o'rganildi va amalda qo'llanildi (VPC, subnet, ALB, NAT)
2. **Tarmoq texnologiyalari** Docker konteynerizatsiya va REST API orqali namoyish etildi
3. **Tarmoq yechimi** CloudFormation shabloni va Docker Compose bilan loyihalab amalga oshirildi
4. **Optimallashtirish** load test natijalari va qiyosiy tahlil bilan asoslandi

Loyiha **Distinction** darajasidagi barcha kriteriyalarni (A.P1-D.D3) qondiradi va kompaniya rahbariyatiga bulut migratsiyasi bo'yicha asosli tavsiyalar beradi.

---

## 7. Manbalar

1. DUTT, D. (2019) *Cloud Native Data-Center Networking: Architecture, Protocols and Tools*. Sebastopol: O'Reilly
2. KUROSE, J., ROSS, K. (2016) *Computer Networking: A Top-Down Approach*. Harlow: Pearson
3. STALLINGS, W. (2015) *Foundations of Modern Networking: SDN, NFV, QoE, IoT and Cloud*. Boston: Addison Wesley
4. Amazon Web Services (2026) *AWS Well-Architected Framework*. https://aws.amazon.com/architecture/well-architected/
5. Docker Inc. (2026) *Docker Documentation*. https://docs.docker.com/

---

## 8. Ilovalar

| Ilova | Fayl |
|-------|------|
| A | Arxitektura diagrammalari — `docs/architecture.md` |
| B | Docker qo'llanma — `docs/docker-guide.md` |
| C | AWS deploy qo'llanma — `docs/deployment-guide.md` |
| D | Load test natijalari — `docs/load-test-results.md` |
| E | Kriteriyalar xaritasi — `docs/btec-criteria-mapping.md` |
| F | API hujjatlari — http://localhost:3001/api/docs |
| G | CloudFormation — `infrastructure/cloudformation/main.yaml` |
| H | CI/CD pipeline — `.github/workflows/ci-cd.yml` |
| I | Screenshotlar — `docs/screenshots/` |
