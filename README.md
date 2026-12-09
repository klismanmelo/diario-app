# Marginália — diário pessoal

Aplicação para registrar pensamentos, ideias, leituras e acontecimentos do dia. Cada anotação
pertence a uma categoria (Introspecção, Ideias, Leituras, Criatividade). O plano é que, ao fim
de cada semana, um agente gere um Journal com os principais acontecimentos e ideias.

Feito com Next.js 16 (App Router, Cache Components), React 19, Tailwind CSS 4 e Prisma ORM 8
sobre PostgreSQL.

## Rodando localmente

Pré-requisito: Node.js 20+. Não precisa de Postgres instalado nem de conta na Prisma:
o `prisma dev` (Prisma 8) sobe um Postgres local e roda o `next dev` ligado a ele.

```bash
npm install
cp .env.example .env
npm run dev        # prisma dev: banco local + migrações + next dev em http://localhost:3000
npm run seed       # cria a pessoa dona do diário e imprime o id
# cole o id em DEFAULT_USER_ID no .env (o Next recarrega sozinho)
```

- `npm run dev:stop` para tudo. Os dados ficam guardados para a próxima vez.
- `npm run db:url` mostra a connection string do banco local (útil para um cliente SQL).
- `npm run next:dev` roda só o Next, usando o `DATABASE_URL` do `.env`.
- O `seed` pode rodar mais de uma vez: se o usuário já existe, só imprime o id.

Como funciona: `module.ts` declara o app para o Prisma Composer (o banco `diario.database`
e o serviço `diario.web`, que é este Next.js; veja `composer/`). Em `src/prisma/db.ts`, o
cliente pega a URL do banco pelo Composer e, fora dele (scripts), usa `DATABASE_URL`.
O `prisma dev` aplica as migrações até o ref `migrations/app/refs/dev.json`. Ao criar uma
migração nova, atualize o ref: `npx prisma migration ref set dev <pasta-da-migração>`.

## Variáveis de ambiente

| Variável | Para quê |
| --- | --- |
| `DEFAULT_USER_ID` | Id do usuário dono das anotações (ainda não há login). |
| `DATABASE_URL` | Opcional: só para scripts ou para usar outro Postgres sem o `prisma dev`. |

## Telas

| Rota | O que tem |
| --- | --- |
| `/` | Redireciona para `/bemvindo` (em `next.config.ts`). |
| `/bemvindo` | Saudação, estatísticas e "Continue de onde parou". |
| `/pagina` | Escolha da categoria e editor em tela cheia para uma nova anotação. |
| `/anotacoes` | Lista de anotações com filtro por categoria. |
| `/anotacoes/[id]` | Abre uma anotação salva no editor para continuar ou editar. |

O editor guarda um rascunho no `localStorage` enquanto você escreve e avisa antes de fechar a aba
com texto não salvo. O rascunho é apagado quando a anotação é finalizada.

## Estrutura

```
app/
  actions/        server actions (criar, atualizar e listar anotações)
  components/     UI (sidebar, navegação mobile, editor, cards…)
  libs/           helpers de cliente (localStorage, rascunhos, tipos)
src/prisma/       contrato do Prisma 8 (contract.prisma) e cliente `db`
migrations/       migrações geradas pelo Prisma
```

Depois de mudar `src/prisma/contract.prisma`, rode `npx prisma contract emit`.

## Scripts

- `npm run dev` — servidor de desenvolvimento
- `npm run build` / `npm start` — build e servidor de produção
- `npm run lint` — ESLint (arquivos gerados pelo Prisma ficam fora)
- `npx tsc --noEmit` — checagem de tipos
