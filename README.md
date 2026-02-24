# 🏐 HandAction Intelligence Portal

Sistema de Gestão e Inteligência para Times de Handebol — estilo F1/Analytics.

## Stack

| Camada | Tecnologia |
|--------|-----------|
| **Frontend** | Next.js 14 (App Router) + Tailwind CSS + Shadcn/Radix UI + TanStack Query + Zustand |
| **Backend** | NestJS + GraphQL (Apollo) + REST API |
| **ORM** | Prisma |
| **Banco de Dados** | PostgreSQL 15 (Docker) |
| **Cache** | Redis 7 (Docker) |
| **OCR** | Tesseract.js (local, sem API externa) |

## Pré-requisitos

- Node.js 20+
- Docker + Docker Compose
- npm 10+

---

## 🚀 Como Executar

### 1. Subir o banco de dados

```bash
cd /home/celjaeger/projects/handaction
docker-compose up -d
```

Aguarde alguns segundos até o PostgreSQL ficar saudável. Verifique com:
```bash
docker-compose ps
```

### 2. Instalar e configurar o backend

```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npx ts-node prisma/seed.ts   # Popula com dados de demonstração
npm run dev
```

> 🔵 API disponível em: `http://localhost:3001/api`  
> 🔵 GraphQL Playground: `http://localhost:3001/graphql`

### 3. Instalar e executar o frontend

```bash
# Em outro terminal
cd ../frontend
npm install
npm run dev
```

> 🌐 App disponível em: `http://localhost:3000`

---

## 📁 Estrutura

```
handaction/
├── docker-compose.yml          # PostgreSQL + Redis + pgAdmin
├── backend/                    # NestJS API
│   ├── src/
│   │   ├── app.module.ts
│   │   ├── main.ts
│   │   ├── prisma/             # PrismaService global
│   │   ├── athletes/           # CRUD + GraphQL + REST + upload foto
│   │   ├── competitions/       # Competições + Partidas + Gols sofridos
│   │   ├── analytics/          # Scout defensivo + Resumo do time
│   │   └── vision/             # OCR (Tesseract.js)
│   └── prisma/
│       ├── schema.prisma       # 7 modelos + enums
│       └── seed.ts             # Dados de demonstração
└── frontend/                   # Next.js 14 App Router
    ├── app/
    │   ├── page.tsx            # Dashboard Principal
    │   ├── athletes/page.tsx   # CRM de Atletas
    │   ├── athlete/[id]/page.tsx # Perfil + Radar Chart
    │   ├── competitions/page.tsx # Competições + OCR
    │   └── scout/page.tsx      # Scout Defensivo
    ├── components/
    │   ├── layout/Sidebar.tsx
    │   ├── athletes/AthleteModal.tsx
    │   └── athletes/EvaluationModal.tsx
    └── lib/api.ts              # Client Axios centralizado
```

## 🎨 Design System

| Token | Valor |
|-------|-------|
| Background | `#0F0F14` |
| Surface | `#1A1A21` |
| Card | `#21212A` |
| Accent | `#FFD700` (amarelo vibrante) |
| Fonte | Inter |

## 📊 Módulos

- **Dashboard**: KPIs do elenco, forma recente, próxima partida
- **CRM Atletas**: Grid com filtros, status de saúde, fotos
- **Perfil do Atleta**: Gráfico Radar (atual vs. média), histórico biomecânico, lesões
- **Competições**: CRUD + upload de imagem com OCR para extrair classificação
- **Scout Defensivo**: Análise de gols sofridos por tipo, posição e período

## 🛠 pgAdmin

Acesse `http://localhost:5050` com:
- Email: `admin@handaction.com`
- Senha: `handpass`
