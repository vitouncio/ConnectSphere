# Arquitetura — ConnectSphere

Visão macro da plataforma de gestão para grupos de networking, cobrindo: membros, indicações, comunicação, performance e financeiro. O documento deriva do desafio e estende o que já está implementado no repositório.

## 1. Objetivos

- Centralizar gestão de membros e interações (negócios, reuniões, avisos).
- Escalável para múltiplos grupos (futuro multi-tenant).
- Auditável e seguro (RBAC simples: ADMIN, MEMBER).
- Evoluível: módulos opcionais podem ser ativados progressivamente.

## 2. Stack e Justificativas

- Frontend: Next.js (App Router) + React — SSR + Client Components para formulários.
- Backend: Route Handlers do Next.js (API REST). Futuro: migração gradual para /api com Edge Functions ou BFF.
- ORM: Prisma — produtividade, tipagem forte, migrações.
- Banco:
  - Dev: SQLite (já no projeto).
  - Prod: PostgreSQL (transações, concorrência, extensões, JSONB).
- Autenticação: Better-auth.
- Estilização: Tailwind CSS.
- Testes: Jest + React Testing Library (unit + integração leve).
- Deploy sugerido: Vercel (frontend/API) + Neon/Render (Postgres) + S3 (assets futuros).

## 3. Diagrama de Arquitetura (Lógico)

```mermaid
flowchart LR
  subgraph Client
    A[Browser / Mobile Web]
  end

  subgraph NextApp[Next.js App]
    UI[React UI Pages/Components]
    API[/api/* Route Handlers]
    Auth[Auth Layer]
    Services[Domain Services]
  end

  DB[(PostgreSQL / SQLite)]
  Queue[(Fila futura: emails, jobs)]
  Metrics[(Observabilidade)]

  A --> UI
  UI --> API
  API --> Auth
  API --> Services
  Services --> DB
  Services --> Queue
  Services --> Metrics
```

## 4. Módulos Funcionais

1. Gestão de Membros:
   - Intenção pública de participação (Application).
   - Aprovação/recusa por ADMIN.
   - Geração de convite (Invite + token).
   - Cadastro completo (User + Member).
2. Comunicação:
   - Avisos internos (Notice).
   - Presença em reuniões (Meeting + MeetingAttendance).
3. Geração de Negócios:
   - Indicações (Referral) — já implementado parcialmente em [`src/app/api/referrals/route.ts`](src/app/api/referrals/route.ts).
   - “Obrigados” (Thank) — registro público de reconhecimento.
4. Acompanhamento & Performance:
   - Reuniões 1:1 (OneToOneMeeting).
   - Dashboards (agregações de Referral, Thank, Attendance).
5. Financeiro:
   - Mensalidades (Invoice / PaymentIntent).
   - Status de pagamento, inadimplência.
6. Segurança / Infra:
   - RBAC: ADMIN controla membros e finanças; MEMBER acessa networking.
   - Auditoria básica: campos createdAt/updatedAt + logs em tabela futura (AuditLog).

## 5. Modelo de Dados (Proposto)

Extensão do atual `schema.prisma` ([`prisma/schema.prisma`](prisma/schema.prisma)). Novas entidades marcadas.

```mermaid
erDiagram
  Application ||--o{ Invite : "tem"
  Application ||--o{ Member : "origina"
  Member ||--o{ Referral : "envia"
  Member ||--o{ Referral : "recebe"
  Member ||--o{ Thank : "emite"
  Member ||--o{ Thank : "recebe"
  Member ||--o{ MeetingAttendance : "participa"
  Meeting ||--o{ MeetingAttendance : "registra"
  Member ||--o{ OneToOneMeeting : "participa A"
  Member ||--o{ OneToOneMeeting : "participa B"
  Member ||--o{ Invoice : "cobrado"
  Invoice ||--o{ Payment : "pagamentos"
  Member ||--o{ Notice : "criou (ADMIN)"
```

### Tabelas / Campos Principais

Resumo (campos essenciais):

- Application(id, name, email, phone?, company?, message?, status, createdAt, updatedAt)
- Invite(id, token, applicationId?, used, expiresAt, createdAt)
- User(id, email, passwordHash, role, createdAt, updatedAt)
- Member(id, name, email, phone?, company?, status, joinedAt, userId?, applicationId?)
- Referral(id, fromMemberId, toMemberId, contact, description, status, createdAt, updatedAt)
- Thank(id, fromMemberId, toMemberId, description, valueAmount?, createdAt)
- Meeting(id, title, dateStart, dateEnd, type, notes?)
- MeetingAttendance(id, meetingId, memberId, status, createdAt)
- OneToOneMeeting(id, memberAId, memberBId, date, notes?, outcome?, createdAt)
- Notice(id, authorMemberId, title, body, publishedAt?, expiresAt?, createdAt)
- Invoice(id, memberId, periodMonth, periodYear, amountCents, status, dueDate, paidDate?, createdAt)
- Payment(id, invoiceId, provider, providerRef?, amountCents, status, createdAt)
- AuditLog(id, actorUserId?, actorMemberId?, action, entity, entityId, snapshotJSON, createdAt)

### Justificativas

- Normalização favorece relatórios (JOINs simples).
- Enum para status em cada domínio (mensalidade, indicação, aplicação).
- Futuro: index compostos (periodMonth+periodYear, status) para queries de dashboard.
- PostgreSQL: possíveis extensões (pg_cron para billing, RLS se multi-tenant).

### Índices Recomendados

- Member(email), Member(status)
- Referral(status, createdAt)
- Thank(createdAt)
- Invoice(memberId, periodYear, periodMonth)
- Meeting(dateStart)
- AuditLog(entity, entityId, createdAt)

## 6. Estrutura de Componentes (Frontend)

Atual estrutura em [`src/components`](src/components):

- ui/ — Button, Input, Select, Modal, Badge (Design System básico).
- features/ — Domínios encapsulados.
  - applications/ (formulário de intenção)
  - admin/ (lista e decisão de solicitações)
  - referrals/ (form + lista)
  - invite/ (token validation)
- auth/ — formulários de SignIn/SignUp.

Proposta de Evolução:

```
components/
  ui/
    (reuso: Button, Card, Table, Alert, Skeleton, Toast)
  layout/
    AppShell.tsx, Sidebar.tsx, TopBar.tsx
  features/
    applications/
    members/
      MemberDirectory.tsx
      MemberProfile.tsx
    referrals/
      ReferralList.tsx
      ReferralStatusBadge.tsx
    thanks/
      ThankCreateForm.tsx
      ThankWall.tsx
    meetings/
      MeetingCalendar.tsx
      MeetingAttendanceTable.tsx
    performance/
      DashboardCards.tsx
      Charts/
    finance/
      InvoiceList.tsx
      PaymentStatusBadge.tsx
    notices/
      NoticeBoard.tsx
      NoticeEditor.tsx
  hooks/
    useFetch.ts, useMutation.ts, usePagination.ts
  context/
    AuthContext.tsx
    ToastContext.tsx
```

Estado Global:

- Autenticação: já resolvida pelo servidor (SSR + session). Client: contexto leve.
- Cache de dados: inicialmente fetch + SWR opcional; evolução para React Query (se granularidade mais complexa).
- Evitar Redux enquanto domínio permanece simples.

## 7. API (REST) — Especificação Principal

Formato padrão de erro: `{ error: string }`.
Autorização via sessão (cookies) + checagem de role.

### Gestão de Membros

1. POST /api/applications  
   - Body: `{ name, email, phone?, company?, message? }`  
   - Response 201: `{ id, status }`  
   - Erros: 400 (campos), 409 (email já existe), 500.  
   - Implementado: ver [`src/app/api/applications/route.ts`](src/app/api/applications/route.ts).

2. GET /api/admin/applications  
   - Auth: ADMIN  
   - Query: `?status=PENDING|ACCEPTED|REJECTED` (opcional)  
   - Response: `[ { id, name, email, company, message, status, createdAt } ]`.

3. POST /api/admin/applications/:id/decision  
   - Auth: ADMIN  
   - Body: `{ action: "accept" | "reject" }`  
   - Se accept: gera Invite (token). Log no console: URL de cadastro.  
   - Response: `{ id, status }`.

4. GET /api/invite/validate?token=...  
   - Valida token ainda não usado e não expirado.  
   - Response: `{ valid: boolean, application: { name, email }? }`.

5. POST /api/invite/complete  
   - Body: `{ token, name, email, password, phone?, company? }`  
   - Cria User + Member; marca Invite.used=true.  
   - Response: `{ memberId }`.

### Indicações (Opção A) — Já parcialmente implementado

1. GET /api/members/search?q=...  
   - Auth: MEMBER  
   - Response: `[ { id, name, company } ]` (exclui self e ADMIN).  
2. GET /api/referrals?box=sent|received  
   - Auth: MEMBER  
   - Response: `{ referrals: [ { id, contact, description, status, createdAt } ] }`.  
3. POST /api/referrals  
   - Body: `{ toMemberId, contact, description }`  
   - Regras: não self; não ADMIN; limites de tamanho (já implementado em [`src/app/api/referrals/route.ts`](src/app/api/referrals/route.ts)).  
4. PATCH /api/referrals  
   - Body: `{ id, status }`.  
   - Somente ator autorizado (sender ou receiver).

### “Obrigados”

1. POST /api/thanks  
   - Body: `{ toMemberId, description, valueAmount? }`.  
   - Response: `{ id }`.  
2. GET /api/thanks?box=sent|received  
   - Response: `[ { id, fromMemberId, toMemberId, description, createdAt } ]`.

### Reuniões / Presença

1. POST /api/meetings (ADMIN)  
   - Body: `{ title, dateStart, dateEnd, type, notes? }`.  
2. POST /api/meetings/:id/attendance  
   - Body: `{ status: "PRESENT"|"ABSENT" }`.  
3. GET /api/meetings/:id/attendance  
   - Response: `[ { memberId, status } ]`.

### 1:1 Meetings

1. POST /api/one-to-one  
   - Body: `{ memberBId, date, notes? }`.  
2. GET /api/one-to-one?memberId=...  
   - Response: `[ { id, memberAId, memberBId, date } ]`.

### Financeiro

1. GET /api/invoices?status=OPEN|PAID|OVERDUE  
   - Response: `[ { id, periodMonth, periodYear, amountCents, status, dueDate } ]`.  
2. POST /api/invoices/generate (ADMIN)  
   - Body: `{ periodMonth, periodYear }`. Gera para todos ativos.  
3. POST /api/payments  
   - Body: `{ invoiceId, provider }`. Simula pagamento.

### Dashboard

1. GET /api/dashboard/summary  
   - Response: `{ membersActive, referralsMonth, thanksMonth, invoicesOverdue }`.  
   - Agregações SQL diretas (COUNT / WHERE date range).

### Avisos

1. POST /api/notices (ADMIN)  
   - Body: `{ title, body, publishedAt?, expiresAt? }`.  
2. GET /api/notices  
   - Response: `[ { id, title, body, publishedAt } ]`.

### Saúde

- GET /api/health — `{ ok: true, time }`.

### Padrões

- Rate Limiting futuro: middleware (IP + key).
- Versionamento: prefixo /api/v1 em evolução.
- CORS: restrito; hoje internal (same origin).
- Observabilidade: logs estruturados + futura coleta (OpenTelemetry).

## 8. Segurança e Autorização

- RBAC central: verificação em cada handler.
- Proteção CSRF: cookies HttpOnly + chamadas fetch internas; endpoints sensíveis podem exigir custom header.
- Hash de senha: bcrypt (já esperado).
- Convites expiram (expiresAt).
- Prevenção Enum Injection: validação server-side estrita.
- Auditoria: ações críticas gravadas em AuditLog (futuro).

## 9. Performance & Escalabilidade

- Paginação em listagens (applications, referrals).
- Índices conforme seção.
- Cache curto (SWR) para dashboards não críticos.
- Sumarizações mensais pré-calculadas (materialized view ou tabela StatsMonthly futura).
- Desacoplamento de tarefas lentas (fila) — envio de email de convite.

## 10. Estrutura de Pastas (Atual + Proposta)

```
src/
  app/
    (rotas públicas e protegidas)
  components/
    ui/ (design system)
    features/ (domínios)
  lib/
    prisma.ts (cliente)
    auth.ts (sessão/RBAC)
    auth-client.ts (helpers client)
  docs/
    ARQUITETURA.md
  tests/
    unit/
    integration/
```

## 11. Estrutura de Testes

Tipos:
- Unit (serviços puros: validação de status de Referral).
- Integration (Route Handlers usando prisma sqlite em memória).
- Component (React Testing Library em formulários principais).

Exemplos de casos:
- Application: POST sem email → 400.
- Referral: self referral → 400.
- Invite complete: token inválido → 400.
- Dashboard summary: retorna contadores consistentes com seed.

Ferramentas:
- Jest + ts-jest.
- Setup: banco temporário (sqlite file em /tmp).
- Seeds específicos por suite.

## 12. Migração / Evolução

Fases sugeridas:
1. Core (Applications, Invite, Member, Auth).
2. Referrals (já parcial).
3. Dashboard básico (agregações).
4. Avisos + presença em reuniões.
5. Financeiro inicial (Invoice).
6. “Obrigados” + 1:1 meetings.
7. Otimizações (cache, fila).

## 13. Observabilidade e Manutenção

- Logs estruturados (console.log → futuro pino + transport).
- Health check /api/health monitorado.
- Alertas (futuro): erros 5xx > threshold.
- Backups Postgres: diário + retenção 7-30 dias.

## 14. Variáveis de Ambiente (Exemplos)

```
DATABASE_URL=postgres://...
AUTH_SECRET=...
INVITE_EXPIRATION_DAYS=7
NODE_ENV=production
LOG_LEVEL=info
BILLING_ENABLED=true
```

## 15. Riscos e Mitigações

| Risco | Mitigação |
|-------|-----------|
| Crescimento de complexidade por módulo | Modularidade em /features e serviços |
| Consultas pesadas (dashboards) | Índices + agregações pré-calculadas |
| Convites vazando | Tokens UUID + expiração |
| Escalabilidade em rota monolítica | Segmentar /api/v1 e futura extração para microserviços |
| Financeiro exige precisão | amountCents (inteiro), sem float |

## 16. Exemplo de Serviço (Padrão Futuro)

Pseudo-camada para regras de Referral (separável do handler):

```ts
// referralService.ts
export function canUpdateReferral(actorMemberId: string, referral: Referral) {
  return referral.fromMemberId === actorMemberId || referral.toMemberId === actorMemberId;
}
```

Integrado em handler para manter lógica reutilizável.

## 17. Diretrizes de Código

- Respostas uniformes `{ error }` ou dados diretos.
- Funções curtas; early return para erros.
- PRs pequenas por módulo.
- Campos limitados em selects (evitar overfetch).

## 18. Futuro: GraphQL / CQRS

- Possível adoção de GraphQL para agregações e complexidade de dashboard.
- CQRS: comandos (mutations) separados de queries (listagens) se escala exigir.

## 19. Conclusão

Documento formaliza expansão do escopo além do já implementado (Applications + Referrals). Estrutura proposta mantém simplicidade inicial e cria base clara para módulos posteriores (Financeiro, Performance, Comunicação), com foco em evolução incremental.

---