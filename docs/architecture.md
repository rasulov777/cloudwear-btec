# CloudWear — Tarmoq Arxitekturasi

## 1. Umumiy arxitektura (Production — AWS)

```mermaid
flowchart TB
    subgraph Internet
        User[Foydalanuvchi / Brauzer]
        Office[Bosh ofis / Omborlar]
    end

    subgraph AWS["AWS Cloud — eu-west-1"]
        DNS[Route 53 DNS]
        
        subgraph VPC["VPC 10.0.0.0/16"]
            IGW[Internet Gateway]
            
            subgraph Public["Public Subnets"]
                ALB[Application Load Balancer]
                NAT[NAT Gateway]
            end
            
            subgraph Private["Private Subnets"]
                ECS_WEB[ECS: Frontend Nginx]
                ECS_API1[ECS: API Server 1]
                ECS_API2[ECS: API Server 2]
                RDS[(RDS PostgreSQL Multi-AZ)]
            end
            
            VPN[Site-to-Site VPN Gateway]
        end
        
        CF[CloudFront CDN]
        ECR[ECR Container Registry]
    end

    User -->|HTTPS| DNS
    DNS --> ALB
    ALB -->|/* path| ECS_WEB
    ALB -->|/api/* path| ECS_API1
    ALB --> ECS_API2
    ECS_API1 --> RDS
    ECS_API2 --> RDS
    ECS_WEB -.->|static assets| CF
    Office -->|IPSec VPN| VPN
    VPN --> VPC
    NAT --> IGW
    Private --> NAT
    ECR -.-> ECS_WEB
    ECR -.-> ECS_API1
```

## 2. Docker Compose arxitekturasi (Development)

```mermaid
flowchart LR
    subgraph Host["Mac / Local Machine"]
        Browser[Brauzer :80]
        
        subgraph DockerNetwork["cloudwear-network"]
            WEB[cloudwear-web<br/>Nginx + React<br/>Port 80]
            API[cloudwear-api<br/>Node.js Express<br/>Port 3001]
            DB[(cloudwear-db<br/>PostgreSQL 16<br/>Port 5432)]
            INIT[cloudwear-db-init<br/>Migration + Seed]
        end
    end

    Browser --> WEB
    WEB -->|/api/* proxy| API
    API --> DB
    INIT --> DB
```

## 3. Ma'lumot oqimi (Data Flow)

```mermaid
sequenceDiagram
    participant U as Foydalanuvchi
    participant N as Nginx Frontend
    participant A as Backend API
    participant D as PostgreSQL
    participant J as JWT Auth

    U->>N: GET / (Dashboard)
    N-->>U: React SPA

    U->>N: POST /api/auth/login
    N->>A: Proxy to backend
    A->>D: SELECT user by email
    D-->>A: User record
    A->>J: Generate JWT token
    A-->>U: {token, user}

    U->>N: GET /api/erp/products (Bearer token)
    N->>A: Proxy with Authorization header
    A->>J: Verify token
    A->>D: SELECT products + suppliers
    D-->>A: Product list
    A-->>U: JSON response
```

## 4. CI/CD Pipeline

```mermaid
flowchart LR
    DEV[Talaba kod yozadi] --> GIT[Git Push to GitHub]
    GIT --> LINT[Stage 1: Lint & Type Check]
    LINT --> BUILD[Stage 2: Build Apps]
    BUILD --> DOCKER[Stage 3: Docker Build]
    DOCKER --> DEPLOY[Stage 4: Deploy to AWS]
    DEPLOY --> TEST[Stage 5: Load Test k6]
    TEST --> LIVE[Production: https://domain.com]
```

## 5. Auto-Scaling mexanizmi

```mermaid
flowchart TB
    ALB[Load Balancer] --> TG[Target Group]
    TG --> T1[Task 1 - CPU 45%]
    TG --> T2[Task 2 - CPU 75%]
    
    T2 -->|CPU > 70%| AS[Auto Scaling Policy]
    AS -->|Scale Out| T3[Task 3 - YANGI]
    AS -->|CPU < 30%| T1
    
    subgraph Metrics
        CPU[CPU Utilization]
        REQ[Request Count]
    end
    
    CPU --> AS
    REQ --> AS
```

## 6. Xavfsizlik qatlamlari

| Qatlam | Texnologiya | Himoya |
|--------|-------------|--------|
| 1 — Tarmoq | VPC, Security Groups | Port va IP filtrlash |
| 2 — Transport | HTTPS/TLS (ACM) | Shifrlangan aloqa |
| 3 — Autentifikatsiya | JWT Bearer Token | Foydalanuvchi tekshiruvi |
| 4 — Avtorizatsiya | Role-based (ADMIN, MANAGER...) | Ruxsat nazorati |
| 5 — Ma'lumotlar | RDS encryption at rest | Disk shifrlash |
| 6 — Ilova | Rate limiting, Helmet.js | API hujumlaridan himoya |

## 7. Subnet dizayni

```
VPC: 10.0.0.0/16 (65,536 IP)
│
├── Public Subnet AZ-a: 10.0.1.0/24 (256 IP)
│   ├── ALB node 1
│   └── NAT Gateway
│
├── Public Subnet AZ-b: 10.0.2.0/24 (256 IP)
│   └── ALB node 2
│
├── Private Subnet AZ-a: 10.0.10.0/24 (256 IP)
│   ├── ECS API tasks
│   └── RDS primary
│
└── Private Subnet AZ-b: 10.0.11.0/24 (256 IP)
    ├── ECS API tasks (scaled)
    └── RDS standby (Multi-AZ)
```
