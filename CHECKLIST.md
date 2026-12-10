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
- [x] `npm run test:lab` passa.
- [x] `npm run build` (Next 16.4.6, Turbopack, Cache Components): sem erros nem avisos.
- [ ] Teste manual: fazer um exercício completo, do começo ao fim (roteiro abaixo).

### Roteiro de teste manual
Com `npm run dev` rodando e o seed feito (`npm run seed` e `npm run seed:lab`):

1. **Navegação**: clique em "Laboratório" na sidebar. O item fica destacado com uma cor; troque de tela e veja o destaque (e a cor) mudar. Repita no celular ou com a janela estreita.
2. **Início do Laboratório**: os 2 exercícios do seed aparecem em "Exercícios disponíveis".
3. **Cadastro manual**: "Cadastrar exercício", tente salvar com um campo obrigatório vazio (o navegador avisa), depois preencha tudo, com uma referência original e outra síntese, e salve. Você cai na página do exercício.
4. **Referências**: na página do exercício, alterne entre "Texto 1" e "Texto 2" (também com as setas do teclado), abra o link da fonte e use "Esconder/Mostrar referências". No celular, elas ficam em "Textos de referência", acima do editor.
5. **Autosave**: escreva algumas frases. Em ~2 s aparece "Salvo às HH:MM".
6. **Continuar depois**: volte ao Laboratório. O exercício aparece em "Continue de onde parou". Abra de novo: o texto está lá. Recarregue a página no meio de uma frase e confirme que nada se perdeu.
7. **Modo foco**: ative e veja a proposta e o painel saírem da frente.
8. **Finalizar**: tente finalizar com o texto vazio (aparece um aviso). Com texto, clique em "Finalizar", depois em "Continuar escrevendo" (nada muda), e de novo em "Finalizar" > "Finalizar".
9. **Registro**: aparece "Exercício finalizado e salvo", com a proposta, o seu texto, a data, o tempo de escrita e as referências, sem edição.
10. **Histórico**: em "Histórico", o exercício aparece; ele saiu da lista de disponíveis e em andamento.
11. **Diário intacto**: escreva e salve uma anotação normal em "Pagina" e confira que ela aparece em "Minhas anotações" e não no Laboratório.

## Laboratório de Escrita, fase 2 (agente gerador)

### Decisões
- [x] Modelo local com Ollama (`llama3.2:latest`), escolhido pelo `.env`, atrás da interface `ProvedorLLM` para trocar depois pela API do Claude.
- [x] Pesquisa de fontes na API da Wikipédia (gratuita, sem chave), separada do modelo: o modelo nunca escolhe nem inventa fontes.

### Banco de dados
- [x] Campo `origin` (`manual` | `ia`) em `WritingExercise`, padrão `manual`. Migração `20261210T0107_exercicio_origem` (ref `dev` apontando para ela).

### Módulo de IA (`app/libs/ia/`, `app/libs/pesquisa/`)
- [x] Provedor Ollama com saída em JSON Schema, validação e até 3 novas tentativas.
- [x] Erros com mensagem clara: Ollama desligado, modelo não baixado, tempo esgotado, limite de uso, resposta fora do formato e falta de fontes.
- [x] Orquestração em 4 etapas: contexto, tema (40/30/30 configurável, sem repetir os temas recentes), proposta e referências.
- [x] Verificação das fontes: o artigo existe, não é desambiguação, tem texto suficiente e a URL responde. Guarda autor, fonte, última revisão e data de consulta.
- [x] Síntese marcada como `sintese` e não atribuída ao autor da fonte; se falhar, o trecho original entra como `original`.
- [x] Ajustes para o modelo de 3B: limpeza de escapes e linhas em branco no texto do modelo, síntese recusada quando não fala do assunto do artigo, e o prompt do tema reforça a categoria.

### App
- [x] Server action `gerarExercicio(categoria?, nivel?)`, gravando pelo mesmo caminho do `criarExercicio`.
- [x] Botão "Gerar exercício" em `/laboratorio`, com categoria e nível opcionais, carregamento com tempo decorrido e erro com "Tentar de novo".
- [x] Selo "Gerado por IA" no card e na proposta.

### Qualidade
- [x] `npm run test:gerador`: 14 testes com modelo e pesquisa falsos.
- [x] `npx tsc --noEmit` e `npm run lint` limpos.
- [x] `npm run gerar:amostra` com o Ollama em 4 categorias e níveis (30 a 53 s cada).
- [x] `npm run build` sem erros nem avisos.
- [ ] Teste manual: gerar pelo botão, abrir o exercício e conferir as referências.

## Autenticação (Better Auth)

### Decisões
- [x] Better Auth com email e senha, cadastro aberto por enquanto.
- [x] Um só app Next.js, com as camadas separadas: API em `app/api/` (Route Handlers) e regras em `app/services/`.
- [x] O adaptador de Prisma do Better Auth ainda não suporta o Prisma 8: ele usa um Pool do `pg` no mesmo banco, e as tabelas ficam no contrato do Prisma (migração `20261210T1607_autenticacao`, ref `dev` apontando para ela).
- [x] `overrides` no `package.json`: o Better Auth pede Prisma 5 a 7 para o adaptador que não usamos.

### Banco
- [x] `User` com `emailVerified`, `image`, `createdAt` e `updatedAt`; novos `Session`, `Account` e `Verification`, com cascade a partir do `User`.
- [x] Script `npm run auth:adotar -- email`: passa anotações e exercícios do usuário antigo (`DEFAULT_USER_ID`) para a conta nova e apaga o antigo.

### Serviços e API
- [x] `app/services/anotacoes.ts`, `laboratorio.ts` e `adocao.ts`: recebem o id do usuário e filtram tudo por ele.
- [x] `app/libs/sessao.ts`: `getUsuarioAtual()`, `exigirUsuario()` (páginas) e `usuarioDaRequisicao()` (API).
- [x] `/api/auth/*` (Better Auth), `/api/anotacoes`, `/api/anotacoes/resumo`, `/api/anotacoes/[id]`, `/api/laboratorio`, `/api/laboratorio/[id]`, `/api/laboratorio/[id]/resposta`, `/api/laboratorio/gerar`.
- [x] Corpos validados com Zod (`app/libs/esquemas.ts`); respostas `{ ok, ... }` com 400, 401, 404 e 500.
- [x] Server Actions removidas: os componentes do navegador usam a API (`app/libs/api.ts`) e as páginas do servidor chamam os serviços direto.

### Segurança
- [x] Senha com hash (scrypt, padrão do Better Auth), mínimo de 8 caracteres.
- [x] Cookie de sessão `httpOnly` e `sameSite=lax` (`secure` em produção, com https).
- [x] Limite de 5 tentativas por minuto em login e cadastro.
- [x] `BETTER_AUTH_SECRET` e `BETTER_AUTH_URL` no `.env.example`.

### Front
- [x] Telas `/entrar` e `/cadastro` no visual do app, com mensagens de erro em português.
- [x] `proxy.ts` manda quem não está logado para `/entrar?volta=...` e quem está logado para fora do login.
- [x] Nome, email e "Sair" na sidebar; "Sair" no cabeçalho do celular. A saudação usa o nome da conta.

### Qualidade
- [x] `npm run test:lab`: isolamento entre dois usuários (exercícios e anotações) e a adoção dos dados.
- [x] Teste pela API com curl: 401 sem login, cadastro, login, senha errada, limite de tentativas, sair, e outro usuário recebendo 404.
- [x] Teste no navegador: cadastro, sair, login voltando para a página pedida.
- [x] `npx tsc --noEmit`, `npm run lint` e `npm run build` limpos.
- [x] README e diagrama de classes atualizados.
- [ ] Você: criar sua conta e rodar `npm run auth:adotar -- seu@email.com`.
