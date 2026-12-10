<div align="center">

# Marginália

**Um diário pessoal para escrever sem julgamentos.**

Registre pensamentos, ideias, leituras e acontecimentos do dia. No fim de cada semana,
um agente vai reunir o que importou num Journal.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma_ORM-8-2D3748?logo=prisma)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-local-4169E1?logo=postgresql&logoColor=white)

</div>

---

## Índice

- [Sobre o projeto](#sobre-o-projeto)
- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Começando](#começando)
- [Scripts](#scripts)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Modelo de dados](#modelo-de-dados)
- [Banco de dados e migrações](#banco-de-dados-e-migrações)
- [Roadmap](#roadmap)

## Sobre o projeto

A Marginália é um diário de anotações pessoais. Cada anotação começa por uma categoria, que
dá o tom da escrita:

| Categoria | Para quê |
| --- | --- |
| **Introspecção** | Diário pessoal: o que você viveu, sentiu e percebeu. |
| **Ideias** | Pensamentos, argumentos e perguntas para desenvolver. |
| **Leituras** | Trechos, interpretações, concordâncias e discordâncias. |
| **Criatividade** | Histórias, personagens, diálogos e cenários. |

O objetivo é que, ao final de cada semana, um agente leia as anotações e gere um **Journal**
com os principais acontecimentos e ideias (veja o [Roadmap](#roadmap)).

## Funcionalidades

- **Boas-vindas** (`/bemvindo`): saudação pelo horário e pelo seu nome, estatísticas
  (registros, dias em que escreveu, palavras) e "Continue de onde parou".
- **Escrever** (`/pagina`): escolha da categoria e editor em tela cheia, com modo foco.
- **Rascunho automático**: o texto fica guardado no navegador enquanto você escreve, o app
  avisa antes de fechar a aba e oferece recuperar ou descartar o rascunho.
- **Minhas anotações** (`/anotacoes`): lista com filtro por categoria e destaque da
  anotação recém-salva.
- **Editar** (`/anotacoes/[id]`): abre uma anotação salva no mesmo editor.
- **Laboratório de Escrita** (`/laboratorio`): exercícios com uma proposta (tema, categoria,
  nível, contexto e questão central) e dois textos de referência. Mostra os exercícios
  disponíveis e os em andamento.
  - **Cadastrar exercício** (`/laboratorio/novo`): cadastro manual da proposta e das duas
    referências, com fonte, URL, datas e se o texto é original ou uma síntese.
  - **Escrever** (`/laboratorio/[id]`): editor amplo com as referências num painel lateral (abas)
    ou recolhíveis no celular, modo foco, salvamento automático no banco e contagem do tempo de
    escrita. Dá para sair e continuar depois. "Finalizar" pede confirmação e guarda o texto.
  - **Histórico** (`/laboratorio/historico`): exercícios concluídos, com a proposta, as
    referências e o texto, só para leitura.
- **Responsivo**: sidebar no desktop, cabeçalho e barra de navegação inferior no celular. O item
  da tela atual fica destacado com uma cor sorteada entre as 4 cores das categorias.

## Tecnologias

| Camada | Ferramenta |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org) (App Router, Cache Components, Server Actions) |
| UI | React 19, Tailwind CSS 4, fontes Inter e Newsreader |
| Dados | [Prisma ORM 8](https://www.prisma.io) com PostgreSQL |
| Ambiente local | `prisma dev` (Prisma Composer): Postgres local, sem conta e sem instalar nada |
| Qualidade | TypeScript, ESLint (`eslint-config-next`) |

## Começando

### Pré-requisitos

- Node.js 22 ou mais novo
- npm

Não é preciso instalar PostgreSQL nem ter conta na Prisma: o `prisma dev` sobe um banco local.

### Instalação

```bash
npm install
cp .env.example .env
```

### Rodando

```bash
npm run dev     # sobe o Postgres local, aplica as migrações e roda o next dev
```

Na primeira vez, com o `npm run dev` rodando, crie o usuário dono do diário:

```bash
npm run seed    # imprime DEFAULT_USER_ID=...
```

Cole o id em `DEFAULT_USER_ID` no `.env`. O Next recarrega sozinho.
Para ter exercícios de exemplo no Laboratório de Escrita, rode `npm run seed:lab`.
Abra http://localhost:3000.

Para parar: `npm run dev:stop`. Os dados ficam guardados para a próxima vez.

## Scripts

| Script | O que faz |
| --- | --- |
| `npm run dev` | `prisma dev`: banco local + migrações + `next dev` |
| `npm run dev:stop` | Para o app e o banco local (os dados ficam) |
| `npm run seed` | Cria (ou reaproveita) o usuário dono do diário e imprime o id |
| `npm run seed:lab` | Cria exercícios de exemplo do Laboratório de Escrita (idempotente) |
| `npm run test:lab` | Testa as server actions do Laboratório contra o banco local (cria e apaga um exercício) |
| `npm run test:gerador` | Testa o agente gerador com um modelo e uma pesquisa falsos (sem rede e sem banco) |
| `npm run gerar:amostra` | Gera exercícios de verdade (Ollama + Wikipédia) e mostra no terminal, sem gravar |
| `npm run db:url` | Mostra a connection string do banco local (para um cliente SQL) |
| `npm run next:dev` | Roda só o Next, usando o `DATABASE_URL` do `.env` |
| `npm run build` / `npm start` | Build e servidor de produção |
| `npm run lint` | ESLint (arquivos gerados pelo Prisma ficam de fora) |
| `npm run contract:emit` | Regenera `contract.json` e `contract.d.ts` a partir do `contract.prisma` |

## Variáveis de ambiente

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `DEFAULT_USER_ID` | Sim | Id do usuário dono das anotações (ainda não há login). Gerado pelo `npm run seed`. |
| `DATABASE_URL` | Não | Só para scripts ou para usar outro Postgres sem o `prisma dev`. |
| `LLM_PROVIDER` | Não | Provedor do modelo de linguagem do agente. Hoje: `ollama` (padrão). |
| `OLLAMA_URL` | Não | Endereço do Ollama. Padrão: `http://localhost:11434`. |
| `LLM_MODEL` | Não | Modelo usado pelo agente. Padrão: `llama3.2:latest`. |
| `LLM_THINK` | Não | `false` desliga o raciocínio ("thinking") de modelos como o qwen3. Vazio para modelos sem esse recurso. |
| `LLM_TIMEOUT_MS` | Não | Tempo máximo de cada chamada ao modelo. Padrão: `120000`. |
| `LAB_DISTRIBUICAO` | Não | Pesos de tema familiar, nova perspectiva e descoberta. Padrão: `40,30,30`. |

Veja [`.env.example`](.env.example).

## Estrutura de pastas

```
.
├── app/
│   ├── actions/          # Server Actions: anotações (createEntry, listEntry) e laboratorio.ts
│   ├── anotacoes/        # Lista (/anotacoes) e edição (/anotacoes/[id])
│   ├── laboratorio/      # Laboratório de Escrita: início, novo, [id] e histórico
│   ├── bemvindo/         # Tela inicial
│   ├── pagina/           # Escolha de categoria + editor de nova anotação
│   ├── components/       # UI: sidebar, navegação mobile, editor, cards… (laboratorio/ à parte)
│   ├── libs/             # Helpers (localStorage, rascunhos, categorias, rótulos do Laboratório, cor de destaque)
│   │   ├── ia/           # Módulo de IA: provedor (Ollama), validação do JSON e o gerador de exercícios
│   │   └── pesquisa/     # Busca de fontes reais (API da Wikipédia) e verificação das URLs
│   ├── globals.css       # Tokens de cor e tipografia
│   └── layout.tsx
├── composer/             # Declaração do app para o Prisma Composer (banco + serviço web)
├── migrations/           # Migrações do Prisma ORM e refs (dev.json)
├── src/prisma/           # contract.prisma, artefatos gerados e o cliente `db`
├── module.ts             # Raiz do app Composer (usada pelo `prisma dev`)
├── prisma.config.ts      # Configuração do Prisma (ORM + Composer)
├── scripts/              # Testes do Laboratório (test:lab, test:gerador) e gerar:amostra
├── seed-user.ts          # Cria o usuário padrão (idempotente)
├── seed-laboratorio.ts   # Exercícios de exemplo do Laboratório (idempotente)
└── CHECKLIST.md          # Checklist de melhorias do projeto
```

## Modelo de dados

Definido em [`src/prisma/contract.prisma`](src/prisma/contract.prisma):

- **User**: `id`, `email` (único), `name`, `entries`.
- **Entry**: `id`, `title`, `content`, `tipo` (enum `TipoPensamento`), `userId`,
  `createdAt`, `updatedAt`.
- **TipoPensamento**: `introspeccao`, `ideias`, `leituras`, `criatividade`.

Laboratório de Escrita (separado das `Entry` do diário):

- **WritingExercise**: proposta de escrita do usuário (`title`, `theme`, `centralQuestion`,
  `context`, `objective`, `category`, `difficulty`, `status`, `origin` (`manual` ou `ia`),
  `createdAt`, `updatedAt`, `completedAt`).
- **ReferenceText**: as referências do exercício, na ordem `position` (1 e 2), com `title`,
  `content`, `author`, `sourceName`, `sourceUrl`, `publishedAt`, `consultedAt`,
  `referenceType` (`original` ou `sintese`) e `materialType`.
- **WritingResponse**: o texto do usuário, um por exercício (`content`, `writingSeconds`,
  `startedAt`, `completedAt`, `updatedAt`).
- Enums: **CategoriaExercicio**, **NivelDificuldade** (`exploracao`, `aprofundamento`,
  `desafio`), **StatusExercicio** (`disponivel`, `em_andamento`, `concluido`),
  **OrigemReferencia** e **OrigemExercicio** (`manual`, `ia`).

## Agente gerador de exercícios

O botão **Gerar exercício**, em `/laboratorio`, pede ao agente uma proposta completa. A categoria
e o nível são opcionais. O exercício é gravado como "Gerado por IA".

**Pré-requisitos:** o [Ollama](https://ollama.com) aberto no computador, com o modelo do `.env`
baixado (`ollama pull llama3.2`), e acesso à internet para a Wikipédia.

A geração (`app/libs/ia/gerador/`) tem 4 etapas:

1. **Contexto:** quantos exercícios existem por categoria e quais foram os temas recentes.
2. **Tema:** sorteia entre tema familiar, nova perspectiva e descoberta (`LAB_DISTRIBUICAO`),
   escolhe a categoria e pede ao modelo um assunto que não repita os recentes, mais dois termos
   de busca com ângulos diferentes.
3. **Proposta:** título, questão central aberta, contexto e objetivo, sem direcionar a resposta.
4. **Referências:** busca os termos na API da Wikipédia, pega dois artigos diferentes, confere se
   cada URL responde e guarda autor, fonte, data da última revisão e data de consulta. O modelo
   escreve uma síntese de cada artigo usando só o texto dele, marcada como `sintese`. Se a síntese
   não vier no formato certo, o trecho do próprio artigo entra como `original`.

O modelo nunca escolhe nem inventa fontes: título, URL e autoria vêm da API. Se não houver duas
fontes verificáveis, o agente tenta outro tema (até 3 vezes) e, se não der, mostra o erro sem gravar.

As respostas do modelo são pedidas em JSON Schema (`format` do Ollama), validadas e repetidas
até 3 vezes quando vêm fora do formato. Para trocar de provedor, implemente `ProvedorLLM`
(`app/libs/ia/provedor.ts`) e registre em `criarProvedor` (`app/libs/ia/index.ts`).

## Banco de dados e migrações

O `npm run dev` roda o `prisma dev`, que lê `module.ts`: um banco Prisma Postgres local
(`diario.database`) e o serviço `diario.web` (este Next.js). Ele aplica as migrações até o
ref `migrations/app/refs/dev.json`. Em `src/prisma/db.ts`, o cliente pega a URL do banco pelo
Composer e, fora dele (scripts como o seed), usa `DATABASE_URL`.

Para mudar o modelo:

```bash
# 1. edite src/prisma/contract.prisma
npm run contract:emit
npx prisma migration plan --name <nome>
npx prisma migration ref set dev <pasta-da-nova-migração>
# 2. reinicie o npm run dev para aplicar
```

## Roadmap

- [x] Escrever anotações por categoria, com rascunho automático
- [x] Listar, filtrar e editar anotações
- [x] Layout responsivo
- [x] Banco local com `prisma dev`
- [x] **Laboratório de Escrita, fase 1**: exercícios cadastrados à mão, referências, editor com
  salvamento automático, finalização e histórico
- [x] **Laboratório de Escrita, fase 2**: agente que escolhe o tema, escreve a proposta e busca
  duas referências verificáveis na Wikipédia (modelo local com Ollama)
- [ ] **Journal semanal**: agente que resume os principais acontecimentos e ideias da semana
- [ ] Login e múltiplos usuários (hoje há um usuário fixo em `DEFAULT_USER_ID`)
- [ ] Busca nas anotações
- [ ] Excluir anotações
