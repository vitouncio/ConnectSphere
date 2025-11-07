# ConnectSphere

Plataforma de gestão para grupos de networking, construída em Next.js (App Router) + Prisma. O repositório inclui o módulo opcional “Sistema de Indicações” (Opção A).

- Documento de Arquitetura: docs/ARQUITETURA.md
- Tema: dark + Poppins
- Autenticação: sessões em banco e RBAC (ADMIN, MEMBER)

## Stack
- Next.js (App Router), React 18+
- Tailwind CSS
- Prisma ORM
- Banco: SQLite (dev); Postgres recomendado em produção
- API: rotas REST via Route Handlers

## Quickstart

1) Requisitos
- Node 18+ (recomendado 20+)
- npm

2) Instalar dependências
- npm install

3) Variáveis de ambiente (.env)
Exemplo mínimo:
```
DATABASE_URL="file:./dev.db"
ADMIN_NAME=Administrador
```
Acompanhar exemplo completo em env.example

4) Banco de dados (Prisma)
- Criar/atualizar schema local (SQLite):
  - npx prisma migrate dev
  - ou: npx prisma db push (para sincronizar sem migration formal)
- Seed:
  - npx tsx prisma/seed.ts
  - Observação: confira prisma/seed.ts para os dados criados (ex.: admin padrão e membros de exemplo).

5) Rodar em desenvolvimento
- npm run dev
- http://localhost:3000

6) Build/produção local
- npm run build
- npm start

## Fluxos principais

- Lobby após login: /home
- Visitante:
  - Intenção de participação: /application
  - Validação de token de convite: /token-validation
- Membro:
  - Indicações (feitas/recebidas): /referrals
- Admin:
  - Dashboard de solicitações: /admin/dashboard

Guards
- /referrals e /home exige sessão.
- /admin/** exige ADMIN; se não logado, redireciona para a página inicial (pública).

## Endpoints principais

Gestão de Membros
- POST /api/applications — cria intenção pública
- GET /api/admin/applications — lista intenções (ADMIN)
- POST /api/admin/applications/:id/decision — aprovar/recusar (ADMIN)

Indicações (Opção A)
- GET /api/members/search?q=… — busca de membros (exclui self e ADMIN)
- GET /api/referrals?box=sent|received — lista indicações do membro
- POST /api/referrals — cria indicação
  - Body: { toMemberId, contact, description }
  - Regras: não pode indicar a si mesmo nem um ADMIN
- PATCH /api/referrals — atualiza status
  - Body: { id, status: "NEW"|"IN_CONTACT"|"CLOSED"|"REJECTED" }

Saúde
- GET /api/health — verificação simples

## Estrutura do projeto

- app/ — rotas (UI e API)
  - admin/, auth/, application/, home/, referrals/, token-*
  - api/… (handlers REST)
- components/
  - ui/ (design system leve: Button, Input, Select, Modal, Badge)
  - features/ (admin, applications, referrals, invite)
- lib/ — prisma, auth, cliente de auth
- prisma/
  - schema.prisma, seed.ts
- docs/
  - ARQUITETURA.md

## Desenvolvimento

Scripts úteis
- npx prisma studio — inspecionar DB local
- npx prisma migrate dev — criar/aplicar migrations
- npx prisma db seed — executar seed

Convenções
- Server Components para páginas/SSR sempre que possível
- Client Components para formulários e interações (modais, selects)
- Respostas de erro padronizadas: { error: string }

## Notas e troubleshooting

- SQLite: filtros case-insensitive com Prisma em dev não usam `mode: "insensitive"`; utilize `contains` simples (LIKE). Em Postgres, prefira ILIKE/citext.
- Next.js 15: em route handlers dinâmicos, `params` é Promise; faça `const { id } = await ctx.params`.
- Se o dashboard Admin não atualizar após decisão, force reload (a UI já faz reload pós-ação).

## Licença
Uso educacional/demonstração do desafio técnico.