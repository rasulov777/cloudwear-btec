# Sizning qadamlaringiz — faqat 3 ta narsa qolgan!

Men qilgan ishlar:
- ✅ To'liq CloudWear platforma (ERP + CRM + WMS)
- ✅ Docker Compose stack
- ✅ BTEC hisobot (`docs/ASSIGNMENT-REPORT.md`)
- ✅ Arxitektura diagrammalari (`docs/architecture.md`)
- ✅ Load test natijalari
- ✅ AWS CloudFormation shabloni
- ✅ CI/CD pipeline
- ✅ Deploy qo'llanmalari

---

## Qadam 1: Screenshotlar oling (30 daqiqa) 📸

Brauzerda oching va screenshot qiling:

| # | URL | Nima ko'rsatish |
|---|-----|-----------------|
| 1 | http://localhost | Dashboard |
| 2 | http://localhost/erp | ERP moduli |
| 3 | http://localhost/crm | CRM moduli |
| 4 | http://localhost/wms | WMS moduli |
| 5 | http://localhost/orders | Buyurtmalar |
| 6 | http://localhost:3001/api/health | API health JSON |
| 7 | http://localhost:3001/api/docs | API docs |

Terminalda:
```bash
docker compose ps
docker images
```

Screenshotlarni `docs/screenshots/` papkasiga saqlang.

---

## Qadam 2: GitHub ga yuklang (15 daqiqa) 🐙

1. https://github.com → **New repository** → nom: `cloudwear-btec`
2. Terminalda:

```bash
cd "/Users/ismoilrasulov/Desktop/PDP University/2-Kurs/Networking"
git init
git add .
git commit -m "CloudWear Wholesale Platform - BTEC Unit 6 Distinction"
git branch -M main
git remote add origin https://github.com/SIZNING_USERNAME/cloudwear-btec.git
git push -u origin main
```

---

## Qadam 3: AWS + Domen (ixtiyoriy, lekin Distinction uchun tavsiya) ☁️

### 3a. AWS account (bepul)
- https://aws.amazon.com/free/ — ro'yxatdan o'ting
- Yoki PDP University orqali **AWS Educate**

### 3b. Domen sotib oling (~$10)
- https://www.namecheap.com
- Masalan: `cloudwear-wholesale.com`

### 3c. Deploy qiling
`docs/deployment-guide.md` faylini oching — barcha qadamlar yozilgan.

Qisqacha:
```bash
# AWS CLI sozlash
aws configure
# Access Key, Secret Key, region: eu-west-1

# Deploy
aws cloudformation deploy \
  --template-file infrastructure/cloudformation/main.yaml \
  --stack-name cloudwear-production \
  --parameter-overrides DomainName=SIZNING-DOMEN.com \
  --capabilities CAPABILITY_IAM
```

---

## Qadam 4: Hisobotni topshiring 📄

Asosiy hisobot fayli: **`docs/ASSIGNMENT-REPORT.md`**

Uni Word/PDF ga ko'chiring:
1. `ASSIGNMENT-REPORT.md` ni oching
2. Screenshotlarni qo'shing (Ilova bo'limiga)
3. O'z ismingiz va sanani tekshiring
4. PDF qiling va topshiring

---

## Vaqt jadvali

| Kun | Vazifa | Kim |
|-----|--------|-----|
| Bugun | Screenshotlar + GitHub | **Siz** |
| Ertaga | Hisobotni Word/PDF qilish | **Siz** |
| 2-3 kun | AWS deploy (ixtiyoriy) | **Siz** (men yo'riqnoma berdim) |
| Deadline | Topshirish | **Siz** |

---

## Yordam kerak bo'lsa

Menga yozing:
- "AWS deploy qil" — qadam-baqadam yordam
- "Hisobotni Word qil" — formatlash yordami
- "Screenshot yo'riqnoma" — batafsil ko'rsatma
