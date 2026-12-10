<div align="center">

# Marginália

**Um diário pessoal para escrever sem julgamentos.**

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma_ORM-8-2D3748?logo=prisma)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-local-4169E1?logo=postgresql&logoColor=white)

</div>

---

## Índice

1. [Nome do projeto](#1-nome-do-projeto)
2. [Descrição do problema](#2-descrição-do-problema)
3. [Objetivo da aplicação](#3-objetivo-da-aplicação)
4. [Integrantes](#4-integrantes)
5. [Principais funcionalidades](#5-principais-funcionalidades)
6. [Tecnologias utilizadas](#6-tecnologias-utilizadas)
7. [Estrutura geral do projeto](#7-estrutura-geral-do-projeto)
8. [Como configurar e executar](#8-como-configurar-e-executar)
9. [Banco de dados](#9-banco-de-dados)
10. [Prints das principais telas](#10-prints-das-principais-telas)
11. [Diagrama de classes](#11-diagrama-de-classes)

---

## 1. Nome do projeto

**Marginália**: diário digital pessoal e Laboratório de Escrita.

O nome vem das anotações que leitores fazem nas margens dos livros: comentários, dúvidas e
ideias que surgem durante a leitura. O aplicativo quer ser esse espaço de margem para o
pensamento do dia a dia.

## 2. Descrição do problema

Muita gente tem ideias, reflexões e percepções ao longo do dia, mas elas se perdem porque não
há um lugar adequado para registrá-las. As ferramentas comuns de notas são pensadas para
tarefas e listas, não para a escrita reflexiva, e não ajudam a separar uma introspecção de uma
ideia, de uma leitura ou de um texto criativo.

Além disso, escrever com regularidade é difícil sem um estímulo. Quem quer desenvolver a
escrita e a argumentação costuma não saber sobre o que escrever, nem onde encontrar
referências confiáveis para ampliar o repertório. E, mesmo quando escreve, raramente revisita
o que produziu para perceber a evolução das próprias ideias ao longo do tempo.

## 3. Objetivo da aplicação

Oferecer um diário digital voltado ao registro de pensamentos, ao desenvolvimento intelectual,
ao autoconhecimento e à escrita criativa. O Marginália reúne três experiências:

- **Diário:** espaço para registrar espontaneamente introspecções, ideias, reflexões sobre
  leituras e produções criativas.
- **Laboratório de Escrita:** exercícios com uma proposta e dois textos de referência,
  inspirados no modelo de redação do ENEM, mas sem estrutura obrigatória, mínimo de palavras
  ou notas. As propostas podem ser cadastradas à mão ou geradas por um agente de inteligência
  artificial que pesquisa o tema e busca fontes verificáveis. A IA atua como provocadora
  intelectual, nunca como autora do texto final.
- **Journal semanal** (em desenvolvimento): ao final de cada semana, um agente reúne os
  principais acontecimentos e ideias registrados num resumo.

## 4. Integrantes

- Klisman

## 5. Principais funcionalidades

### Conta

- **Cadastro e login** (`/cadastro`, `/entrar`): email e senha (mínimo de 8 caracteres), com
  [Better Auth](https://better-auth.com). A sessão fica num cookie `httpOnly` e dura 7 dias.
- **Cada um vê só o que é seu:** anotações e exercícios ficam presos à conta. Quem não está
  logado vai para o login e volta para a página que tentou abrir.
- **Limite de tentativas:** 5 tentativas de login ou cadastro por minuto.
- **Sair:** no fim da barra lateral (ou no cabeçalho, no celular).

### Diário

- **Boas-vindas** (`/bemvindo`): saudação pelo horário e pelo nome, estatísticas (registros,
  dias em que escreveu, palavras) e atalho para "Continue de onde parou".
- **Escrever** (`/pagina`): escolha da categoria (Introspecção, Ideias, Leituras ou
  Criatividade) e editor em tela cheia, com modo foco.
- **Rascunho automático:** o texto fica guardado no navegador enquanto se escreve. O app avisa
  antes de fechar a aba e oferece recuperar ou descartar o rascunho.
- **Minhas anotações** (`/anotacoes`): lista com filtro por categoria e destaque da anotação
  recém-salva.
- **Editar anotação** (`/anotacoes/[id]`): abre uma anotação salva no mesmo editor.

| Categoria | Para quê |
| --- | --- |
| **Introspecção** | O que você viveu, sentiu e percebeu. |
| **Ideias** | Pensamentos, argumentos e perguntas para desenvolver. |
| **Leituras** | Trechos, interpretações, concordâncias e discordâncias. |
| **Criatividade** | Histórias, personagens, diálogos e cenários. |

### Laboratório de Escrita

- **Início** (`/laboratorio`): exercícios disponíveis e em andamento.
- **Gerar exercício com IA:** um agente (modelo local via Ollama) escolhe o tema sem repetir os
  recentes, escreve a proposta (título, questão central, contexto e objetivo) e busca duas
  referências reais na Wikipédia, conferindo se as URLs respondem. O modelo nunca inventa
  fontes: título, URL e autoria vêm da API.
- **Cadastrar exercício** (`/laboratorio/novo`): cadastro manual da proposta e das duas
  referências, com fonte, URL, datas e se o texto é original ou uma síntese.
- **Escrever** (`/laboratorio/[id]`): editor amplo com as referências num painel lateral,
  modo foco, salvamento automático no banco e contagem do tempo de escrita. Dá para sair e
  continuar depois.
- **Histórico** (`/laboratorio/historico`): exercícios concluídos, com a proposta, as
  referências e o texto produzido, só para leitura.

### Interface

- **Responsiva:** barra lateral no computador, cabeçalho e barra de navegação inferior no
  celular.

## 6. Tecnologias utilizadas

| Camada | Ferramenta |
| --- | --- |
| Linguagem | TypeScript |
| Framework | [Next.js 16](https://nextjs.org) (App Router, Server Components, Route Handlers) |
| Interface | React 19, Tailwind CSS 4, fontes Inter e Newsreader |
| Banco de dados | PostgreSQL |
| ORM | [Prisma ORM 8](https://www.prisma.io) |
| Autenticação | [Better Auth](https://better-auth.com) (email e senha), ligado direto no Postgres via `pg` |
| Validação | [Zod](https://zod.dev) nas rotas da API |
| Ambiente local | `prisma dev` (Prisma Composer): sobe o Postgres local sem instalar nada |
| Inteligência artificial | [Ollama](https://ollama.com) com o modelo `llama3.2` (local e gratuito) |
| Pesquisa de fontes | API da Wikipédia |
| Qualidade | ESLint (`eslint-config-next`), scripts de teste com `tsx` |

## 7. Estrutura geral do projeto

```
.
├── app/
│   ├── api/              # API (Route Handlers): auth/, anotacoes/ e laboratorio/
│   ├── services/         # Regras e acesso ao banco: anotacoes, laboratorio, adocao
│   ├── entrar/, cadastro/ # Login e cadastro
│   ├── anotacoes/        # Lista (/anotacoes) e edição (/anotacoes/[id])
│   ├── bemvindo/         # Tela inicial
│   ├── pagina/           # Escolha de categoria + editor de nova anotação
│   ├── laboratorio/      # Laboratório de Escrita: início, novo, [id] e histórico
│   ├── components/       # Componentes de interface (laboratorio/ à parte)
│   ├── libs/             # Auxiliares: auth (Better Auth), sessao, api (cliente), esquemas (Zod)…
│   │   ├── ia/           # Provedor de IA (Ollama) e agente gerador de exercícios
│   │   └── pesquisa/     # Busca de fontes na Wikipédia e verificação das URLs
│   ├── globals.css       # Cores e tipografia
│   └── layout.tsx
├── composer/             # Declaração do app para o Prisma Composer (banco + serviço web)
├── docs/                 # Diagrama de classes e prints das telas
├── migrations/           # Migrações do banco
├── scripts/              # Testes do Laboratório e geração de amostras
├── src/prisma/           # contract.prisma (modelo de dados) e cliente do banco
├── proxy.ts              # Manda quem não está logado para /entrar
├── module.ts             # Raiz do app Composer (usada pelo `prisma dev`)
├── prisma.config.ts      # Configuração do Prisma
├── seed-user.ts          # Cria o usuário antigo, de antes do login (só para testar a adoção)
└── seed-laboratorio.ts   # Exercícios de exemplo do Laboratório
```

## 8. Como configurar e executar

### Pré-requisitos

- Node.js 22 ou mais novo, com npm.
- Não é preciso instalar PostgreSQL nem ter conta na Prisma: o `prisma dev` sobe um banco local.
- Opcional, para gerar exercícios com IA: [Ollama](https://ollama.com) instalado e o modelo
  baixado (`ollama pull llama3.2`), além de acesso à internet para a Wikipédia.

### Passo a passo

```bash
# 1. Instalar as dependências e criar o .env
npm install
cp .env.example .env

# 2. Gerar o segredo da sessão e colar em BETTER_AUTH_SECRET no .env
openssl rand -base64 32

# 3. Subir o banco local, aplicar as migrações e iniciar o Next.js
npm run dev
```

4. Abra http://localhost:3000 e crie sua conta em **Criar conta**.
5. Opcional, em outro terminal: `npm run seed:lab -- seu@email.com` cria exercícios de exemplo no Laboratório.

**Já usava o app antes do login?** As anotações antigas estão no usuário do `DEFAULT_USER_ID`.
Depois de criar a conta, rode `npm run auth:adotar -- seu@email.com` para passar tudo para ela.
O usuário antigo é apagado e o `DEFAULT_USER_ID` pode sair do `.env`.

Para parar: `npm run dev:stop`. Os dados ficam guardados para a próxima vez.

### Variáveis de ambiente

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `BETTER_AUTH_SECRET` | Sim | Segredo que assina os cookies de sessão (`openssl rand -base64 32`). |
| `BETTER_AUTH_URL` | Sim | Endereço do app, igual ao do navegador. Local: `http://localhost:3000`. |
| `DEFAULT_USER_ID` | Não | Só para `npm run auth:adotar`: id do usuário de antes do login. |
| `DATABASE_URL` | Não | Só para scripts ou para usar outro Postgres sem o `prisma dev`. |
| `LLM_PROVIDER` | Não | Provedor do modelo de linguagem. Hoje: `ollama` (padrão). |
| `OLLAMA_URL` | Não | Endereço do Ollama. Padrão: `http://localhost:11434`. |
| `LLM_MODEL` | Não | Modelo usado pelo agente. Padrão: `llama3.2:latest`. |
| `LLM_THINK` | Não | `false` desliga o raciocínio de modelos como o qwen3. |
| `LLM_TIMEOUT_MS` | Não | Tempo máximo de cada chamada ao modelo. Padrão: `120000`. |
| `LAB_DISTRIBUICAO` | Não | Pesos de tema familiar, nova perspectiva e descoberta. Padrão: `40,30,30`. |

### Scripts

| Script | O que faz |
| --- | --- |
| `npm run dev` | Banco local + migrações + `next dev` |
| `npm run dev:stop` | Para o app e o banco local (os dados ficam) |
| `npm run seed:lab -- email` | Cria exercícios de exemplo do Laboratório para a conta |
| `npm run auth:adotar -- email` | Passa as anotações e exercícios de antes do login para a conta |
| `npm run test:lab` | Testa os serviços do Laboratório e das anotações no banco local, inclusive que um usuário não vê os dados de outro |
| `npm run test:gerador` | Testa o agente gerador com modelo e pesquisa simulados |
| `npm run gerar:amostra` | Gera exercícios reais (Ollama + Wikipédia) no terminal, sem gravar |
| `npm run db:url` | Mostra a connection string do banco local |
| `npm run build` / `npm start` | Build e servidor de produção |
| `npm run lint` | ESLint |

## 9. Banco de dados

- **SGBD:** PostgreSQL, acessado pelo Prisma ORM 8.
- **Ambiente local:** o `npm run dev` executa o `prisma dev`, que lê o `module.ts` e sobe um
  banco Prisma Postgres local (`diario.database`) junto com o serviço web. As migrações em
  `migrations/` são aplicadas automaticamente.
- **Modelo de dados:** definido em [`src/prisma/contract.prisma`](src/prisma/contract.prisma).
- **Autenticação:** o adaptador de Prisma do Better Auth ainda não suporta o Prisma 8. Por isso
  o Better Auth grava direto no Postgres (`pg`), mas as tabelas `User`, `Session`, `Account` e
  `Verification` continuam no contrato e são criadas pelas migrações do Prisma. Não rode
  `npx auth migrate`.

### Tabelas

| Entidade | Descrição | Principais campos |
| --- | --- | --- |
| **User** | Pessoa dona do diário | `id`, `email` (único), `name`, `emailVerified`, `image` |
| **Session** | Sessão de login (Better Auth) | `token` (único), `expiresAt`, `ipAddress`, `userAgent`, `userId` |
| **Account** | Forma de login (Better Auth). Email e senha é o provedor `credential` | `providerId`, `accountId`, `password` (hash), `userId` |
| **Verification** | Códigos temporários (Better Auth) | `identifier`, `value`, `expiresAt` |
| **Entry** | Anotação do diário | `title`, `content`, `tipo`, `userId`, `createdAt`, `updatedAt` |
| **WritingExercise** | Exercício do Laboratório | `title`, `theme`, `centralQuestion`, `context`, `objective`, `category`, `difficulty`, `status`, `origin`, `completedAt` |
| **ReferenceText** | Texto de referência de um exercício (posição 1 ou 2) | `title`, `content`, `author`, `sourceName`, `sourceUrl`, `publishedAt`, `consultedAt`, `referenceType`, `materialType` |
| **WritingResponse** | Texto escrito pelo usuário num exercício | `content`, `writingSeconds`, `startedAt`, `completedAt` |

### Relacionamentos

- Um **User** tem várias **Session** e **Account** (1:N), excluídas junto com ele (cascade).
- Um **User** escreve várias **Entry** (1:N).
- Um **User** possui vários **WritingExercise** (1:N).
- Um **WritingExercise** tem até duas **ReferenceText** (1:N, únicas por `exerciseId` + `position`).
- Um **WritingExercise** tem no máximo uma **WritingResponse** (1:1).
- Ao excluir um exercício, as referências e a resposta são excluídas junto (cascade).

### Enumerações

| Enum | Valores |
| --- | --- |
| `TipoPensamento` | `introspeccao`, `ideias`, `leituras`, `criatividade` |
| `CategoriaExercicio` | `filosofia`, `sociologia`, `psicologia`, `tecnologia`, `ciencia`, `historia`, `politica`, `criatividade`, `literatura`, `educacao`, `cultura` |
| `NivelDificuldade` | `exploracao`, `aprofundamento`, `desafio` |
| `StatusExercicio` | `disponivel`, `em_andamento`, `concluido` |
| `OrigemExercicio` | `manual`, `ia` |
| `OrigemReferencia` | `original`, `sintese` |

## 10. Prints das principais telas

### Tela inicial (boas-vindas)

![Tela inicial](docs/imagens/tela-inicial.png)

### Escrever uma anotação

![Escrever uma anotação](docs/imagens/cadastro.png)

### Minhas anotações

![Minhas anotações](docs/imagens/listagem.png)

### Laboratório de Escrita

![Laboratório de Escrita](docs/imagens/laboratorio.png)

### Escrevendo um exercício

![Escrevendo um exercício](docs/imagens/laboratorio-escrita.png)

### Histórico de exercícios

![Histórico de exercícios](docs/imagens/laboratorio-historico.png)

## 11. Diagrama de classes

![Diagrama de classes](docs/diagrama-classes.png)

O diagrama foi gerado a partir de `src/prisma/contract.prisma`. A fonte editável está em
[`docs/diagrama-classes.dot`](docs/diagrama-classes.dot) e pode ser renderizada de novo com
[Graphviz](https://graphviz.org): `dot -Tpng -Gdpi=150 docs/diagrama-classes.dot -o docs/diagrama-classes.png`.
