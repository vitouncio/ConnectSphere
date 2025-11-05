# Arquitetura — Plataforma de Gestão para Grupos de Networking

## Visão geral
Este documento descreve a arquitetura proposta para a plataforma de gestão de grupos de networking: frontend Next.js (React) + backend API (Next.js API / Node) + Banco relacional (Postgres). Foco em segurança, auditabilidade e escalabilidade.

## Diagrama (Mermaid)
```mermaid
flowchart LR
  A[Browser (React/Next.js)] -->|HTTPS| B[Frontend (Next.js - app router)]
  B -->|REST/JSON| C[Backend API (Next.js app API routes / Node)]
  C --> D[(Postgres DB)]
  C --> E[(Redis cache)]:::cache
  C --> F[(Object Storage - S3)]
  subgraph Admin
    B --> G[Admin UI]
  end
  classDef cache fill:#f2f2f2,stroke:#999
```

## Escolha do banco
- Proposta: Postgres (relacional).
  - Justificativa: relacionamentos claros (membros ↔ indicações ↔ reuniões), capacidade analítica (SQL para relatórios e dashboards), maturidade e suporte a transações/consistência.
  - Alternativa: MongoDB se esperarmos esquema muito dinâmico, porém desnormalização e joins para relatórios podem complicar.

## Modelo de dados (resumo — tabelas principais)

- applications (intenção pública)
  - id (uuid, PK)
  - name
  - email
  - phone
  - message
  - status (enum: pending, accepted, rejected)
  - created_at, updated_at

- members
  - id (uuid, PK)
  - application_id (FK nullable)
  - name, email, phone, role, company
  - joined_at, status

- announcements
  - id, title, body, author_id (FK members), published_at

- meetings
  - id, title, date, location, notes

- presence (checkins)
  - id, meeting_id (FK), member_id (FK), status (present/absent), checked_at

- referrals (indicações)
  - id, from_member_id, to_member_id, lead_description, status (sent, negotiating, closed), created_at, closed_at

- transactions (financeiro)
  - id, member_id, amount, due_date, paid_at, status

- one_on_one_meetings
  - id, member_a_id, member_b_id, scheduled_at, notes, status

Observação: adicionar índices em campos de consulta frequente (email, status, created_at).

## Estrutura de componentes (frontend)
- src/
  - app/ (Next app router)
    - layout.tsx, page.tsx, api/
  - components/
    - ui/ (botões, inputs, modal, form-controls)
    - features/
      - applications/
        - ApplicationForm.tsx
        - ApplicationList.tsx (admin)
      - members/
      - announcements/
      - referrals/
    - layout/
      - Header.tsx
      - Footer.tsx
  - hooks/
    - useAuth.ts
    - useFetch.ts
  - services/
    - api.ts (fetch wrapper)
  - context/
    - AuthContext.tsx (se necessário)

Estado global:
- Para começo, evitar Redux; usar React Context / SWR/React Query para cache e sincronização de dados.

## Definição de API (principais endpoints)
Exemplo REST (JSON). Base: /api

1) Gestão de aplicações (intenção)
- POST /api/applications
  - Descrição: criar intenção pública
  - Request:
    - { name, email, phone?, message? }
  - Response 201:
    - { id, status: "pending", created_at }

- GET /api/admin/applications
  - Descrição: listar aplicações (admin)
  - Query params: ?status=pending|accepted|rejected
  - Response 200:
    - [ { id, name, email, phone, message, status, created_at } ]

- PATCH /api/admin/applications/:id/decision
  - Descrição: aprovar/recusar
  - Request:
    - { action: "accept" | "reject" }
  - Response 200:
    - { id, status }

2) Indicações (referrals)
- POST /api/referrals
  - Request:
    - { from_member_id, to_member_id, description }
  - Response 201: referral created

- PATCH /api/referrals/:id (atualizar status)
  - Request: { status: "sent" | "negotiating" | "closed" }

3) Check-in em reuniões
- POST /api/meetings/:meetingId/checkin
  - Request: { member_id, type: "present" }
  - Response: 200 checkin

(Adicionar autenticação/roles: JWT ou session; admin endpoints protegidos.)

## Entregáveis mínimos para avaliação prática
- Documento de arquitetura (este arquivo).
- Implementação de um fluxo: public form de aplicação + API para criar aplicação + endpoint admin para listar/decidir.
- Testes unitários mínimos para o endpoint API (ex: jest or vitest).

## Operação / deployment (resumo)
- Frontend + backend: Next.js (Vercel/Node). DB: managed Postgres (Heroku, Supabase, Neon).
- Armazenamento de arquivos: S3.
- Autenticação: OAuth2 / providers + Role-based access para admin.