# CloudWear Deployment Guide

## BTEC Unit 6 — AWS Cloud Deployment with Domain

This guide covers deploying the CloudWear Wholesale Platform to AWS with full networking infrastructure.

---

## Prerequisites

- AWS Account (free tier eligible)
- Domain name (e.g., from Namecheap, GoDaddy, or Route 53)
- GitHub account (for CI/CD)
- Docker installed locally
- AWS CLI configured (`aws configure`)

---

## Step 1: Domain Setup (DNS — C.P5)

### Option A: AWS Route 53 (Recommended)

1. Go to **Route 53** → **Hosted Zones** → **Create hosted zone**
2. Enter your domain: `cloudwear.uz` (or your domain)
3. Copy the 4 NS records
4. Update nameservers at your domain registrar

### Option B: External Registrar

Point these records to your ALB after deployment:
- `A` record: `@` → ALB DNS name (Alias)
- `CNAME` record: `api` → ALB DNS name

---

## Step 2: AWS Infrastructure Deployment

```bash
# Deploy CloudFormation stack
aws cloudformation deploy \
  --template-file infrastructure/cloudformation/main.yaml \
  --stack-name cloudwear-production \
  --parameter-overrides DomainName=yourdomain.com \
  --capabilities CAPABILITY_IAM \
  --region eu-west-1
```

This creates:
| Resource | Purpose | BTEC Criteria |
|----------|---------|---------------|
| VPC (10.0.0.0/16) | Isolated network | C.P5, A.P2 |
| Public Subnets (×2) | ALB, NAT Gateway | C.P5 |
| Private Subnets (×2) | ECS, RDS | C.P5 |
| Internet Gateway | Public internet access | A.P2 |
| NAT Gateway | Private subnet outbound | C.P5 |
| ALB | Load balancing | C.P5, C.M3 |
| RDS PostgreSQL | Database (private) | C.P6 |
| ECS + Auto Scaling | Container orchestration | A.D1, D.M4 |
| Route 53 | DNS routing | C.P5 |
| Security Groups | Firewall rules | A.P1 |

---

## Step 3: Database Setup

```bash
# Create database secret
aws secretsmanager create-secret \
  --name cloudwear/db \
  --secret-string '{"password":"YOUR_STRONG_PASSWORD"}'

# Run migrations
cd backend
DATABASE_URL="postgresql://cloudwear:PASSWORD@RDS_ENDPOINT:5432/cloudwear_db" \
  npx prisma migrate deploy
DATABASE_URL="..." npm run seed
```

---

## Step 4: Docker & ECR

```bash
# Create ECR repositories
aws ecr create-repository --repository-name cloudwear-wholesale-api
aws ecr create-repository --repository-name cloudwear-wholesale-web

# Login to ECR
aws ecr get-login-password --region eu-west-1 | \
  docker login --username AWS --password-stdin ACCOUNT_ID.dkr.ecr.eu-west-1.amazonaws.com

# Build and push
docker build -t cloudwear-api ./backend
docker tag cloudwear-api:latest ACCOUNT_ID.dkr.ecr.eu-west-1.amazonaws.com/cloudwear-wholesale-api:latest
docker push ACCOUNT_ID.dkr.ecr.eu-west-1.amazonaws.com/cloudwear-wholesale-api:latest

docker build --build-arg VITE_API_URL=https://api.yourdomain.com -t cloudwear-web ./frontend
docker tag cloudwear-web:latest ACCOUNT_ID.dkr.ecr.eu-west-1.amazonaws.com/cloudwear-wholesale-web:latest
docker push ACCOUNT_ID.dkr.ecr.eu-west-1.amazonaws.com/cloudwear-wholesale-web:latest
```

---

## Step 5: CI/CD (GitHub Actions)

Add these secrets to your GitHub repository:

| Secret | Value |
|--------|-------|
| `AWS_ACCESS_KEY_ID` | IAM user access key |
| `AWS_SECRET_ACCESS_KEY` | IAM user secret |
| `DOMAIN_NAME` | yourdomain.com |
| `API_URL` | https://api.yourdomain.com |

Push to `main` branch → automatic deployment.

---

## Step 6: Load Testing (C.M3, D.M4)

```bash
# Install k6
brew install k6  # macOS

# Run load test
API_URL=https://api.yourdomain.com k6 run scripts/load-test.js

# Results saved to scripts/load-test-results.json
```

---

## Step 7: VPN Setup (C.P5 — Optional for Distinction)

For Site-to-Site VPN connecting branch offices:

```bash
# Create Customer Gateway
aws ec2 create-customer-gateway \
  --type ipsec.1 \
  --public-ip YOUR_OFFICE_PUBLIC_IP \
  --bgp-asn 65000

# Create Virtual Private Gateway
aws ec2 create-vpn-gateway --type ipsec.1

# Attach to VPC and create VPN Connection
# See AWS VPN documentation for full setup
```

---

## Architecture Diagram

```
                    ┌─────────────┐
                    │  Route 53   │
                    │    (DNS)    │
                    └──────┬──────┘
                           │
                    ┌──────▼──────┐
                    │     ALB     │
                    │(Load Balance)│
                    └──────┬──────┘
                           │
              ┌────────────┼────────────┐
              ▼            ▼            ▼
         ┌────────┐  ┌────────┐  ┌────────┐
         │Frontend│  │ API #1 │  │ API #2 │  ← Auto Scaling
         │ (ECS)  │  │ (ECS)  │  │ (ECS)  │
         └────────┘  └───┬────┘  └───┬────┘
                         │           │
                    ┌────▼───────────▼────┐
                    │   RDS PostgreSQL    │
                    │  (Private Subnet)   │
                    └─────────────────────┘

    ┌──────────────── VPC 10.0.0.0/16 ────────────────┐
    │  Public Subnet          Private Subnet           │
    │  (ALB, NAT GW)          (ECS, RDS)               │
    └──────────────────────────────────────────────────┘
                           ▲
                      VPN Tunnel
                           │
                    ┌──────┴──────┐
                    │ Branch Office│
                    └─────────────┘
```

---

## Verification Checklist

- [ ] Website accessible at https://yourdomain.com
- [ ] API health check: https://api.yourdomain.com/api/health
- [ ] Login works with admin credentials
- [ ] All ERP/CRM/WMS modules display data
- [ ] Load test passes thresholds
- [ ] Auto-scaling triggers under load
- [ ] CI/CD pipeline runs successfully
- [ ] SSL certificate active (HTTPS)

---

## Cost Estimate (AWS Free Tier)

| Service | Free Tier | Monthly Cost (after) |
|---------|-----------|---------------------|
| EC2/ECS Fargate | 750 hrs | ~$15-30 |
| RDS db.t3.micro | 750 hrs | ~$15 |
| ALB | 750 hrs | ~$20 |
| NAT Gateway | — | ~$32 |
| Route 53 | — | ~$0.50 |
| **Total** | | **~$50-80/month** |

> Use AWS Educate or free tier credits for academic projects.
