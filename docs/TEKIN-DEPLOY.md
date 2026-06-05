# TEKIN Deploy — Pul kerak emas! 🆓

## Sizga beriladigan bepul manzillar

| Xizmat | Bepul URL (misol) |
|--------|-------------------|
| **Sayt (Frontend)** | `https://cloudwear-web.onrender.com` |
| **API (Backend)** | `https://cloudwear-api.onrender.com` |
| **Database** | Render PostgreSQL (ichki, bepul) |

> Bu `.com` domen — **bepul subdomain**. Pul to'lash shart emas.

---

## Mendan nima kerak? — FAQAT 2 TA NARSA

| # | Siz berasiz | Nima uchun |
|---|-------------|------------|
| 1 | **GitHub account** | Kodni bulutga yuklash (bepul) |
| 2 | **Render.com account** | Saytni internetga chiqarish (bepul) |

**Kerak EMAS:**
- ❌ Pul / bank karta
- ❌ AWS account
- ❌ Domen sotib olish
- ❌ Kredit karta

---

## 5 daqiqada deploy — qadam-baqadam

### Qadam 1: GitHub repo yarating (3 daqiqa)

1. https://github.com ga kiring → login
2. **+** → **New repository**
3. Nom: `cloudwear-btec`
4. **Public** tanlang → **Create**

Terminalda (o'z username ingizni yozing):

```bash
cd "/Users/ismoilrasulov/Desktop/PDP University/2-Kurs/Networking"

git remote add origin https://github.com/SIZNING_USERNAME/cloudwear-btec.git
git push -u origin main
```

### Qadam 2: Render.com ga ulaning (2 daqiqa)

1. https://render.com ga kiring
2. **Get Started** → **Sign up with GitHub** (GitHub orqali — oson)
3. GitHub ga ruxsat bering

### Qadam 3: Blueprint deploy (5 daqiqa)

1. Render dashboard → **New +** → **Blueprint**
2. GitHub repongizni tanlang: `cloudwear-btec`
3. Render `render.yaml` ni avtomatik topadi
4. **Apply** bosing
5. 5-10 daqiqa kuting (build jarayoni)

### Qadam 4: Tayyor! ✅

Render sizga beradi:
- 🌐 **Sayt:** `https://cloudwear-web.onrender.com`
- 🔌 **API:** `https://cloudwear-api.onrender.com/api/health`

**Login:** `admin@cloudwear.com` / `Admin@2026`

---

## BTEC assignment uchun yetarlimi?

| Talab | Bepul Render bilan |
|-------|-------------------|
| Bulutda veb-sayt | ✅ `*.onrender.com` |
| DNS (domen) | ✅ Render subdomain = DNS |
| Ma'lumotlar bazasi | ✅ PostgreSQL bepul |
| Docker | ✅ Lokal Docker + Render Docker backend |
| HTTPS | ✅ Avtomatik SSL |
| CI/CD | ✅ GitHub push → avtomatik rebuild |

**Distinction uchun:** Lokal Docker screenshotlari + bulutdagi live URL = to'liq dalil.

---

## Muhim eslatmalar

### Bepul plan cheklovlari
- Sayt **15 daqiqa** ishlatilmasa uxlaydi → birinchi ochish 30-60 soniya kutish
- PostgreSQL bepul **90 kun** (keyin yangi DB yaratasiz yoki lokal Docker ishlatasiz)
- Oylik 750 soat — assignment uchun yetarli

### Agar build xato bersa
Render dashboard → **Logs** → xatoni ko'ring va menga yuboring.

---

## Alternativ bepul variantlar

| Platform | Bepul URL | Eslatma |
|----------|-----------|---------|
| **Render** ⭐ | `*.onrender.com` | Eng oson, to'liq stack |
| Vercel | `*.vercel.app` | Faqat frontend |
| Netlify | `*.netlify.app` | Faqat frontend |
| Railway | `*.railway.app` | $5/oy kredit (cheklangan) |
| Fly.io | `*.fly.dev` | Murakkabroq |

**Tavsiya:** Render — bitta joyda frontend + backend + database.

---

## Screenshotlar (hisobot uchun)

Deploy dan keyin screenshot oling:
1. `https://cloudwear-web.onrender.com` — login sahifasi
2. Dashboard, ERP, CRM, WMS
3. Render dashboard — 3 ta servis (web, api, db)
4. `https://cloudwear-api.onrender.com/api/health`

---

## Yordam

Menga yuboring:
1. GitHub repo linki (deploy qilgandan keyin)
2. Render build xatosi (agar bo'lsa)

Men tuzatib beraman.
