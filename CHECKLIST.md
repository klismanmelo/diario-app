# Checklist de melhorias do diario-app

Itens levantados na revisão do projeto. Marque `[x]` quando concluído.

## Navegação e páginas
- [x] `/` mostra só "Diario App": redirecionar para `/bemvindo`.
- [x] Criar `/anotacoes` (menu "Minhas anotações" e botão "Ver todas as anotações").
- [x] "Continue de onde parou" aponta para `/escrever?nota=…` (rota inexistente): abrir e editar uma nota salva.
- [x] No celular a sidebar some (`hidden md:flex`) sem menu alternativo: criar navegação mobile.
- [x] Item da página atual quase não se distinguia na sidebar e na barra do celular (fundo `surface` muito próximo do fundo e "Escrever" sempre preenchido): agora tem indicador colorido, ícone colorido e texto em destaque, todos os itens no mesmo estilo. A cor é sorteada a cada página entre as 4 cores das categorias (`app/libs/cor-destaque.ts`).

## Dados
- [x] `listEntry.ts` não busca `tipo` e devolve `null` fixo: categoria da última nota vazia e borda sempre rosa.

## Editor
- [x] Texto se perde ao fechar, recarregar ou voltar do navegador: adicionar `beforeunload` e rascunho em `localStorage`.
- [x] Depois de "Finalizar", confirmar para a pessoa que a anotação foi salva.

## Configuração e limpeza
- [x] `.gitignore` com `.env*` ignora o `.env.example`: versionar `.env.example` com `DEFAULT_USER_ID`.
- [x] `seed-user.ts` falha ao rodar 2x (email único): tornar idempotente.
- [x] Remover `script.ts` de teste.
- [x] Remover `@prisma/client` 7 (instalado sem uso).
- [x] Alteração não commitada em `app/bemvindo/page.tsx` (`connection()`): revisar e manter.
- [x] README ainda é o modelo padrão do Next: escrever um README do projeto.

## Qualidade
- [x] `npm run lint` limpo (6 erros e 6 avisos, ex.: `setState` dentro de `useEffect` em `editor.tsx` e `welcome.tsx`).
- [x] `npx tsc --noEmit` limpo.

## Como foi resolvido
- `/` redireciona para `/bemvindo` (redirect em `next.config.ts`, compatível com Cache Components).
- Nova lista em `/anotacoes` com filtro por categoria, estado vazio e aviso "Anotação salva".
- Nova rota `/anotacoes/[id]`: abre a nota no mesmo editor; "Finalizar" atualiza a nota (`atualizarEntrada`).
- "Continue de onde parou" e a lista usam o mesmo `NotaCard`, com a cor e o nome da categoria.
- `listEntry.ts` busca `tipo`, ordena por `updatedAt` e tem `listarEntradas` e `obterEntrada`.
- Celular: cabeçalho com o logo e barra de navegação inferior (`mobile-nav.tsx`), com os mesmos itens da sidebar (`nav-items.tsx`).
- Editor: rascunho em `localStorage` a cada digitação, aviso `beforeunload`, aviso "Recuperamos um rascunho" com opção de descartar, selo "Rascunho salvo" na escolha de categoria. Depois de salvar, o botão mostra "Salvo" e a pessoa vai para `/anotacoes` com a nota destacada.
- `setState` em `useEffect` trocado por `useSyncExternalStore` (`app/libs/local-store.ts`).
- ESLint ignora os arquivos gerados pelo Prisma (`migrations/**`, `src/prisma/contract.d.ts`).
- `connection()` em `app/bemvindo/page.tsx` mantido: é necessário com Cache Components para ler o banco na hora da requisição. Falta só commitar.
- `npm run lint`, `npx tsc --noEmit` e `next build` passam.

## Banco local com `prisma dev`
- [x] O banco temporário do `create-db` expirou: trocado pelo banco local do `npx prisma dev` (Prisma 8 + Composer).
- [x] `module.ts` + `composer/` declaram o banco e o app; `src/prisma/db.ts` usa a URL do Composer.
- [x] Scripts `dev`, `dev:stop`, `db:url`, `seed`; `.prisma-composer/` e `.alchemy/` no `.gitignore`.
- [x] Erro "Could not validate `instant`" no `/`: redirect movido para `next.config.ts`.
- [x] Aviso do `pnpm-lock.yaml` na home: `turbopack.root` fixado na pasta do projeto.

## Laboratório de Escrita, fase 1 (sem IA)

### Banco de dados
- [x] Modelos `WritingExercise`, `ReferenceText` e `WritingResponse`, ligados ao `User` e separados das `Entry`.
- [x] Migração `20261210T0006_laboratorio_escrita` (ref `dev` apontando para ela).
- [x] Seed com 2 exercícios e referências reais (`npm run seed:lab`, idempotente).

### Backend (`app/actions/laboratorio.ts`)
- [x] `listarExercicios`, `obterExercicio`.
- [x] `criarExercicio`: cadastro manual com as duas referências, numa transação.
- [x] `salvarRascunho` (autosave) e `finalizarExercicio`, com status, datas e tempo de escrita.
- [x] Teste de ponta a ponta: `npm run test:lab`.

### Telas
- [x] Item "Laboratório" na sidebar e na navegação do celular.
- [x] `/laboratorio`: exercícios disponíveis e em andamento.
- [x] `/laboratorio/novo`: formulário de cadastro manual.
- [x] `/laboratorio/[id]`: proposta (tema, categoria, nível, contexto, questão central), referências em abas num painel lateral (recolhíveis no celular), editor amplo com modo foco e salvamento automático.
- [x] Finalizar com confirmação; depois disso o texto fica só para leitura.
- [x] `/laboratorio/historico`: exercícios concluídos com proposta, referências e texto.

### Qualidade
- [x] `npx tsc --noEmit` e `npm run lint` limpos.
- [ ] `npm run build`.
- [ ] Teste manual: fazer um exercício completo, do começo ao fim.

