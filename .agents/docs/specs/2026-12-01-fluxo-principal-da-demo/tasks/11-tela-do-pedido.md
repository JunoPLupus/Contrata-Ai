# Task: Tela do pedido com os orçamentos

- **Status:** `bloqueada`
- **Criado em:** 2026-12-04
- **Atualizado em:** 2026-12-04 — criação
- **Tipo:** `feat`
- **Alcance:** `só front`
- **Modo:** `agente implementa, Juno revisa`
- **Spec:** [spec.md](../spec.md) · [design.md](../design.md)
- **Bloqueada por:** 07-nome-prestador-orcamentos.md, 10-meus-pedidos.md, 20-orcamentos-encerrados-pedido.md
- **Branch:** `feat/juno/fluxo-principal-da-demo-11`

## 1. Contexto e critérios

### Problema

O card de "Meus pedidos" leva a `/cliente/pedidos/:id`, que ainda não existe: o clique cai na rota coringa e
volta para a home. A cliente não tem onde ver a descrição completa do pedido nem os orçamentos que recebeu.

### Objetivo

Uma tela do pedido em `/cliente/pedidos/:id`: no topo, o status (etiqueta), a data e a descrição completa do
pedido; abaixo, os orçamentos recebidos, cada um com o nome do prestador, o valor em reais, o prazo e a
descrição, na ordem de chegada. No pedido sem orçamentos, a mensagem de que ainda não chegou nenhum. No
pedido aceito, o orçamento aceito vem no topo, destacado; no cancelado, os recebidos aparecem só para
leitura. O aceite não entra aqui (`12-aceite.md`).

### Referências

- Spec: decisões da tela do pedido (topo com descrição, status e data; todo card leva à tela, em qualquer
  status; aceito destacado; cancelado só leitura) e da lista de orçamentos com encerrados (abertura desta
  task, Q1); CA-03, CA-04 e CA-18.
- Design: "A tela do pedido (11) busca o pedido em `GET /solicitacoes/:id`"; nota da 11 na lista de tasks;
  "Perfil ativo = área da rota"; estratégia de testes do front.
- `10-meus-pedidos.md` (tela da cliente feita com a base: abas, card, etiqueta, estado vazio, testes com
  `HttpTestingController`) e o que a `07-nome-prestador-orcamentos.md` e a `20-orcamentos-encerrados-pedido.md`
  entregam na API (`nomePrestador`; itens `encerrado`).
- `.agents/docs/guides/front.md` (cabeçalho da página, card e etiqueta, estado vazio, "Como conferir").

### Critérios de aceite

CA-03, CA-04 e CA-18 (do CA-18, a parte de ver os recebidos com o aceito destacado; "nenhum orçamento oferece
a opção de aceitar" já vale aqui, porque a tela não tem aceite, e passa a ser provado de verdade na
`12-aceite.md`, que acrescenta o botão).

## 2. O que fazer nesta tarefa

### Fica fora

- O aceite, o aviso de pagamento e a ida ao contrato: `12-aceite.md`.
- O link "Ver contrato" no pedido aceito: `13-detalhe-contrato.md` (CA-08).
- Editar ou cancelar o pedido.
- Os orçamentos `cancelado` pelo próprio prestador (a API não os devolve; spec).
- Mudar a API: o nome vem da 07 e os encerrados vêm da 20.
- Contador de caracteres e limite da descrição (estacionamento).

### Decisões

- **Rota `/cliente/pedidos/:id`** dentro da área `cliente` (com o `authGuard` dela), para onde o card da 10 já
  aponta — design.
- **Duas chamadas:** `GET /solicitacoes/:id` (pedido) e `GET /solicitacoes/:id/orcamentos` (orçamentos), em
  paralelo — design. Entram como métodos dos serviços: `SolicitacoesService.buscarPorId` e
  `OrcamentosService.listarDaSolicitacao`, no padrão dos métodos que já existem lá (o `gerar-orcamento` faz
  a chamada do pedido direto com o `HttpClient`; não muda aqui) — proposta desta task.
- **Orçamentos `encerrado` na lista**, vindos da API (20) — abertura desta task, Q1 e Q5, 2026-12-04; spec e
  design atualizados.
- **Valor em reais pelo locale pt-BR:** `registerLocaleData` e os providers `LOCALE_ID` = `pt-BR` e
  `DEFAULT_CURRENCY_CODE` = `BRL` num arquivo `web/src/app/core/locale.ts`, usado pelo `app.config.ts` e pelos
  testes da tela; o valor sai com o pipe `currency` (ex.: "R$ 1.800,00"). As datas de hoje são numéricas
  (`dd/MM/yy`) e não mudam. Tira do estacionamento o item do locale — descartado: um pipe próprio com
  `Intl.NumberFormat` (repete o que o Angular já faz) — abertura desta task, Q2, 2026-12-04.
- **Rótulo e tom da etiqueta do pedido compartilhados:** o mapa `STATUS` da home vai para o
  `solicitacao.model.ts` (ex.: `STATUS_SOLICITACAO`), e a home e a tela do pedido o usam — descartado:
  repetir na tela (a regra em dois lugares) — abertura desta task, Q3, 2026-12-04.
- **Layout proposto pelo agente, com as peças da base:** cabeçalho da página com "Voltar" (para
  `/cliente/home`), sobretítulo "MEU PEDIDO" e título "Detalhes do pedido"; um card com a etiqueta, a data
  (`dd/MM/yy`, com `faCalendar`) e a descrição completa (sem o corte de 3 linhas do card da lista); a seção
  "Orçamentos recebidos" com um card por orçamento (nome do prestador, valor, prazo pelo pipe `prazoHoras` e a
  descrição) — abertura desta task, Q4, 2026-12-04; o Juno pode redesenhar na revisão.
- **Aceito no topo, com etiqueta "Aceito" (`--sucesso`) e borda verde; os outros sem etiqueta**, inclusive
  no pedido cancelado — descartados: os outros esmaecidos com "Não escolhido" (pior leitura, variante a mais)
  e esconder os outros atrás de "Ver outros orçamentos" (componente a mais; o CA-18 pede ver os recebidos) —
  abertura desta task, Q6, 2026-12-04. A borda verde entra como modificador de card na base (ex.:
  `.card--destaque-sucesso` em `_cards.scss`), documentado no guia — proposta desta task.
- **Ordem de chegada** (mais antigos primeiro, pela `dataCriacao`), com o aceito sempre no topo —
  descartados: menor valor primeiro (favorece o preço e muda de lugar a cada orçamento novo) e mais recentes
  primeiro (o primeiro a chegar afunda) — abertura desta task, Q7, 2026-12-04.
- **Sem nome do prestador** (a API não resolveu: prestador ou usuário apagado, 07): o card mostra
  "Prestador" — proposta desta task.
- **Estados da tela, sem desenho, propostos nesta task:** estado vazio do CA-04 com `faInbox`, "Nenhum
  orçamento ainda" e "Assim que um prestador enviar um orçamento, ele aparece aqui."; carregando; erro
  ("Não foi possível carregar o pedido.", com "Tentar novamente"), inclusive no 404/403 de pedido inexistente
  ou de outra cliente.

### Em aberto

nada (a task espera só a `20-orcamentos-encerrados-pedido.md`)

### Passos

1. Rodar o `ng build` e o `ng test` e anotar no Andamento (base).
2. `core/locale.ts` e `app.config.ts` com o locale pt-BR.
3. Modelos e serviços: `STATUS_SOLICITACAO` no `solicitacao.model.ts` (e a home passando a usá-lo);
   `nomePrestador?` no `Orcamento`; `buscarPorId` e `listarDaSolicitacao` nos serviços.
4. `.card--destaque-sucesso` em `_cards.scss`, na vitrine e no guia de front.
5. Tela do pedido (`features/cliente/pedido/`): cabeçalho, card do pedido, lista ordenada, estado vazio,
   carregando e erro; SCSS só com o que for da tela. Rota em `app.routes.ts` e teste dela no
   `app.routes.spec.ts`.
6. `pedido.component.spec.ts` com os testes da seção 3.
7. Build, testes, busca da seção 4 do guia, mutação e navegador.

### Ler antes de começar

- `web/src/app/features/cliente/home/home.component.ts` (e `.html`, `.scss`, `.spec.ts`)
- `web/src/app/features/prestador/hub/hub-prestador.component.spec.ts` (teste das classes globais)
- `web/src/app/features/prestador/gerar-orcamento/gerar-orcamento.component.ts` (busca do pedido por id e
  `voltar()`)
- `web/src/app/shared/pipes/prazo-horas.pipe.ts` e `web/src/app/shared/components/estado-vazio/estado-vazio.component.ts`
- `web/src/app/core/models/solicitacao.model.ts`, `web/src/app/core/models/orcamento.model.ts`,
  `web/src/app/core/services/solicitacoes.service.ts` e `web/src/app/core/services/orcamentos.service.ts`
- `web/src/app/app.config.ts`, `web/src/app/app.routes.ts` e `web/src/app/app.routes.spec.ts`
- `web/src/styles/_cards.scss`, `web/src/styles/_etiquetas.scss` e `.agents/docs/guides/front.md`
- `web/src/app/features/vitrine/vitrine.component.html`

### Arquivos previstos

- Criados: `web/src/app/core/locale.ts`; `web/src/app/features/cliente/pedido/pedido.component.ts`, `.html`,
  `.scss` e `.spec.ts`.
- Alterados: `web/src/app/app.config.ts`; `web/src/app/app.routes.ts` e `app.routes.spec.ts`;
  `web/src/app/core/models/solicitacao.model.ts` e `orcamento.model.ts`;
  `web/src/app/core/services/solicitacoes.service.ts` e `orcamentos.service.ts`;
  `web/src/app/features/cliente/home/home.component.ts` (só o mapa `STATUS` compartilhado);
  `web/src/styles/_cards.scss`; `web/src/app/features/vitrine/vitrine.component.html` (exemplo do card com
  destaque); `.agents/docs/guides/front.md` (card com destaque e valor em reais); esta task.

### Não deve mudar

- A API.
- O comportamento e o visual de "Meus pedidos" (a home só troca de onde vem o mapa de status).
- O layout, o menu e as outras rotas.
- O hub, o pedido geral e o fazer orçamento.
- Os componentes de abas e de estado vazio, e o pipe `prazoHoras`.

Precisou alterar um arquivo fora dos previstos, uma dependência, um schema ou um contrato da API?
Pare e avise antes: isso é mudança de escopo e precisa ser aprovada (e registrada nesta task).

### Impacto

- **Contrato da API:** não — usa `nomePrestador` (07) e os itens `encerrado` (20).
- **Banco:** não
- **Front:** sim — tela nova e rota `/cliente/pedidos/:id`; locale pt-BR no app; modificador de card com
  destaque na base; mapa de status do pedido compartilhado.
- **Permissões e segurança:** não — a API continua restringindo o pedido e os orçamentos à dona (403); a
  tela só mostra o erro.
- **Testes existentes que mudam de propósito:** não — `home.component.spec.ts` continua provando os mesmos
  rótulos e tons (o mapa só muda de arquivo); `app.routes.spec.ts` ganha um teste e mantém os de hoje.
  Procurado por "STATUS", "Orcamento", "SolicitacoesService", "OrcamentosService" e "cliente/pedidos" nos
  `.spec.ts`.
- **Documentação:** sim — `.agents/docs/guides/front.md` (card com destaque; valor com `currency`).

Teste que quebrar e não estiver no eixo de testes é regressão até prova em contrário.

## 3. Como validar o que foi feito

**Antes de começar:** rode as suítes abaixo e anote o resultado no Andamento (o `app.spec.ts` já falha,
"should render title").

| Critério | Teste que prova |
|---|---|
| CA-03 | `pedido.component.spec.ts` — "deve mostrar o pedido com a descrição completa, o status e a data (CA-03)" |
| CA-03 | `pedido.component.spec.ts` — "deve mostrar cada orçamento com o nome do prestador, o valor, o prazo e a descrição (CA-03)" |
| CA-03 | `pedido.component.spec.ts` — "usa as classes globais de página, card e etiqueta (CA-03)" |
| CA-04 | `pedido.component.spec.ts` — "deve avisar que ainda não chegou nenhum orçamento (CA-04)" |
| CA-18 | `pedido.component.spec.ts` — "deve destacar o orçamento aceito no topo do pedido encerrado (CA-18)" |
| CA-18 | `pedido.component.spec.ts` — "deve mostrar os orçamentos recebidos do pedido cancelado, sem destaque (CA-18)" |
| CA-18 | `pedido.component.spec.ts` — "não deve oferecer aceite em nenhum orçamento do pedido encerrado (CA-18)" |

O último já passa hoje (a tela não tem aceite): só prova junto da mutação que acrescenta um botão "Aceitar" em
todo orçamento. Também na suíte, sem critério próprio: a ordem de chegada, o "Prestador" sem nome, o erro
com "Tentar novamente" e a rota (`app.routes.spec.ts`, "a tela do pedido abre em /cliente/pedidos/:id").
Valores esperados escritos à mão (ex.: "R$ 1.800,00", com o espaço que o Angular põe depois do "R$"
normalizado no teste; "3 dias").

Comandos (Docker `node:22`, da raiz do projeto):

- `rtk docker run --rm -v "$PWD/web":/app -w /app node:22 npx ng build` (depois, apagar `web/dist` pelo
  Docker, porque ele é criado como root)
- `rtk docker run --rm -v "$PWD/web":/app -w /app node:22 npx ng test --watch=false`
- Busca de valores escritos à mão (seção 4 do guia de front) em `web/src/app/features/cliente/pedido`, que
  deve sair vazia.
- **Mutação manual:** ordem invertida; o aceito fora do topo; o aceito sem destaque; o valor sem o locale
  (sai "R$1,800.00"); a lista vazia sem o estado vazio; um botão "Aceitar" em todo orçamento (6 mutantes;
  todos devem ser detectados).
- **Checagem manual:** a tela no navegador (desktop e celular), com a conta de demo da cliente, no pedido
  aberto com orçamento e nos três pedidos encerrados do seed (`09-seed-contratos-demo.md`); sem as contas de
  demo para o agente, fica para a revisão do Juno.

A task só está concluída com todos os comandos passando e a evidência registrada no fechamento.
"Terminei" sem evidência não conta: se uma checagem não pôde ser feita, diga qual e por quê.

## 4. Andamento

## 5. Fechamento

- **O que foi feito:**
- **Arquivos alterados:**
- **Decisões tomadas no caminho:**
- **Testes antes de começar:**
- **Testes no fim:**
- **Evidência por critério:**
- **Checagens não feitas:**
- **Ficou para depois:**
- **Commits entregues:**
