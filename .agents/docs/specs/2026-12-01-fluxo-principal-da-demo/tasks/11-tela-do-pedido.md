# Task: Tela do pedido com os orçamentos

- **Status:** `concluída`
- **Criado em:** 2026-12-04
- **Atualizado em:** 2026-12-05 — concluída (aprovada pelo Juno)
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

Uma tela do pedido em `/cliente/pedidos/:id`, pelo desenho do Juno de 2026-12-05. No topo: "Voltar",
sobretítulo "MEU PEDIDO", título "Detalhes do pedido" com a etiqueta de status ao lado. Depois, um card com a
categoria ("Categoria › Subcategoria"), a data e a descrição completa. Abaixo, "Orçamentos recebidos": um
card por orçamento, na ordem de chegada, com a inicial do prestador num círculo, a etiqueta de estado
("Disponível", "Aceito" ou "Encerrado"), o nome, o começo da descrição numa linha, o prazo e o valor em reais.
O aceito vem no topo, com borda verde; os encerrados ficam esmaecidos. Clicar num card abre uma janela com o
orçamento inteiro: a descrição completa e "Enviado em" com a data. No pedido sem orçamentos, a mensagem de que
ainda não chegou nenhum. O aceite não entra aqui (`12-aceite.md`).

### Referências

- Spec: decisões da tela do pedido (topo com descrição, status e data; todo card leva à tela, em qualquer
  status; cancelado só leitura), da lista de orçamentos com encerrados (abertura desta task, Q1) e as da
  rodada de 2026-12-05 (estado em cada orçamento, janela de detalhes, categoria, "MEU PEDIDO"); CA-03, CA-04
  e CA-18.
- Design: "A tela do pedido (11) busca o pedido em `GET /solicitacoes/:id`"; notas da 11, da 12 e da 13 na
  lista de tasks; "Perfil ativo = área da rota"; estratégia de testes do front.
- Desenho do Juno de 2026-12-05 (três imagens: pedido aberto com dois orçamentos, pedido com orçamento aceito
  e a janela de detalhes). O botão "Aceitar orçamento", a faixa "Apenas um orçamento pode ser aceito…" e o
  "Ver contrato" do desenho são da 12 e da 13.
- `10-meus-pedidos.md` (tela da cliente feita com a base: abas, card, etiqueta, estado vazio, testes com
  `HttpTestingController`) e o que a `07-nome-prestador-orcamentos.md` e a `20-orcamentos-encerrados-pedido.md`
  entregam na API (`nomePrestador`; itens `encerrado`).
- `.agents/docs/guides/front.md` (cabeçalho da página, card e etiqueta, estado vazio, "Como conferir").

### Critérios de aceite

CA-03, CA-04 e CA-18 (do CA-18, a parte de ver os recebidos com o aceito destacado e os outros encerrados;
"nenhum orçamento oferece a opção de aceitar" já vale aqui, porque a tela não tem aceite, e passa a ser provado
de verdade na `12-aceite.md`, que acrescenta o botão).

## 2. O que fazer nesta tarefa

### Fica fora

- O aceite: o botão "Aceitar orçamento" (no card e na janela), a faixa informativa sobre aceitar um só e o
  aviso de pagamento — `12-aceite.md`.
- O "Ver contrato" no card do aceito: `13-detalhe-contrato.md` (CA-08).
- Editar ou cancelar o pedido.
- O id do pedido na tela (rodada de 2026-12-05, Q4).
- A categoria no card da lista de pedidos (spec).
- Os orçamentos `cancelado` pelo próprio prestador (a API não os devolve; spec).
- Mudar a API: o nome vem da 07, os encerrados vêm da 20 e a categoria sai do `GET /categorias`.
- Contador de caracteres e limite da descrição (estacionamento).

### Decisões

- **Rota `/cliente/pedidos/:id`** dentro da área `cliente` (com o `authGuard` dela), para onde o card da 10 já
  aponta — design.
- **Três chamadas em paralelo:** `GET /solicitacoes/:id` (pedido), `GET /solicitacoes/:id/orcamentos`
  (orçamentos) e `GET /categorias` (nome da categoria) — design. As duas primeiras entram como métodos dos
  serviços, `SolicitacoesService.buscarPorId` e `OrcamentosService.listarDaSolicitacao`, no padrão dos que já
  existem lá; a terceira usa o `getCategorias` de hoje — proposta desta task.
- **Categoria "Categoria › Subcategoria"**, como o campo do pedido geral: procura o `idCategoria` do pedido
  nas subcategorias aninhadas de cada categoria; sem achar (ou com o `GET /categorias` falhando), a tela segue
  sem a categoria, sem erro — design e rodada de 2026-12-05, Q5; o "sem achar" é proposta desta task.
- **Orçamentos `encerrado` na lista**, vindos da API (20) — abertura desta task, Q1 e Q5, 2026-12-04.
- **Estado em cada orçamento:** "Disponível" (pendente, `etiqueta--info`), "Aceito" (`etiqueta--sucesso`, no
  topo, com borda verde) e "Encerrado" (`etiqueta--neutra`, card esmaecido), inclusive no pedido cancelado —
  descartado: só o aceito com etiqueta (Q6 da abertura, revista) — rodada de 2026-12-05, Q1. A borda verde e o
  esmaecido entram como modificadores de card na base (ex.: `.card--destaque-sucesso` e `.card--esmaecido`
  em `_cards.scss`), documentados no guia — proposta desta task.
- **Janela de detalhes do orçamento:** o card inteiro é um botão que abre a janela, com a inicial, a etiqueta,
  o nome, o prazo, o valor, a descrição completa e "Enviado em dd/MM/yy" (`dataCriacao`); fecha pelo "X", pelo
  Esc e clicando fora — rodada de 2026-12-05, Q2 e Q3. A janela é um componente genérico da base,
  `shared/components/janela/`, sobre o `<dialog>` nativo (foco, Esc e fundo escuro do próprio navegador), com
  o conteúdo projetado, porque a 12 vai precisar de outra janela (o aviso de pagamento) — descartado: Angular
  CDK (dependência nova para uma janela) — proposta desta task.
- **Valor em reais pelo locale pt-BR:** `registerLocaleData` e os providers `LOCALE_ID` = `pt-BR` e
  `DEFAULT_CURRENCY_CODE` = `BRL` num arquivo `web/src/app/core/locale.ts`, usado pelo `app.config.ts` e pelos
  testes da tela; o valor sai com o pipe `currency` (ex.: "R$ 1.800,00"). As datas de hoje são numéricas
  (`dd/MM/yy`) e não mudam. Tira do estacionamento o item do locale — descartado: um pipe próprio com
  `Intl.NumberFormat` (repete o que o Angular já faz) — abertura desta task, Q2, 2026-12-04.
- **Rótulo e tom da etiqueta do pedido compartilhados:** o mapa `STATUS` da home vai para o
  `solicitacao.model.ts` (ex.: `STATUS_SOLICITACAO`), e a home e a tela do pedido o usam — descartado:
  repetir na tela (a regra em dois lugares) — abertura desta task, Q3, 2026-12-04. O rótulo e o tom do estado
  do orçamento ficam no `orcamento.model.ts` (ex.: `ESTADO_ORCAMENTO`), no mesmo formato — proposta desta task.
- **"Voltar" para a aba de onde a cliente veio:** a home abre a aba que vem na URL
  (`/cliente/home?aba=encerrados`; sem o parâmetro ou com valor desconhecido, "Em aberto"), e o "Voltar" do
  pedido manda a aba tirada do status (aberto → "Em aberto"; aceito ou cancelado → "Encerrados"), pela mesma
  regra que a home usa para filtrar, que vai para o `solicitacao.model.ts` — descartados: o voltar do
  navegador (`history.back()`; quem entrou direto no pedido sai do app) e guardar a aba num serviço (o F5 perde)
  — revisão do Juno, 2026-12-05, Q1 A. Ao trocar de aba, a home troca o `?aba=` da URL com `replaceUrl` (sem
  entrada nova no histórico), para o F5 e o voltar do navegador manterem a aba; a URL só muda na troca, não ao
  abrir a home — descartado: só ler a aba da URL (o F5 em "Encerrados" voltava para "Em aberto") — revisão do
  Juno, 2026-12-05, Q1 B da rodada seguinte.
- **Layout pelo desenho do Juno de 2026-12-05**, com as peças da base: cabeçalho da página com "Voltar" (para
  `/cliente/home`, na aba do pedido), sobretítulo "MEU PEDIDO" (sem o id: rodada de 2026-12-05, Q4), título "Detalhes do pedido"
  e a etiqueta de status ao lado; card do pedido com a categoria, a data (`dd/MM/yy`, com `faCalendar`), o
  rótulo "DESCRIÇÃO" e a descrição completa; cards de orçamento com "PRAZO ESTIMADO" (pipe `prazoHoras`) e
  "VALOR ESTIMADO"; no celular, prazo e valor descem para baixo do nome — descartado: o layout proposto na
  abertura (Q4 de 2026-12-04), trocado pelo desenho.
- **Ordem de chegada** (mais antigos primeiro, pela `dataCriacao`), com o aceito sempre no topo —
  descartados: menor valor primeiro (favorece o preço e muda de lugar a cada orçamento novo) e mais recentes
  primeiro (o primeiro a chegar afunda) — abertura desta task, Q7, 2026-12-04.
- **Sem nome do prestador** (a API não resolveu: prestador ou usuário apagado, 07): o card mostra
  "Prestador", e o círculo, "P" — proposta desta task.
- **Estados da tela, sem desenho, propostos nesta task:** estado vazio do CA-04 com `faInbox`, "Nenhum
  orçamento ainda" e "Assim que um prestador enviar um orçamento, ele aparece aqui."; carregando; erro
  ("Não foi possível carregar o pedido.", com "Tentar novamente"), inclusive no 404/403 de pedido inexistente
  ou de outra cliente.

### Em aberto

nada

### Passos

1. Rodar o `ng build` e o `ng test` e anotar no Andamento (base).
2. `core/locale.ts` e `app.config.ts` com o locale pt-BR.
3. Modelos e serviços: `STATUS_SOLICITACAO` no `solicitacao.model.ts` (e a home passando a usá-lo);
   `nomePrestador?` e `ESTADO_ORCAMENTO` no `orcamento.model.ts`; `buscarPorId` e `listarDaSolicitacao` nos
   serviços.
4. Base: `.card--destaque-sucesso` e `.card--esmaecido` em `_cards.scss`; componente `janela` em
   `shared/components/`, com teste; os dois na vitrine e no guia de front.
5. Tela do pedido (`features/cliente/pedido/`): cabeçalho, card do pedido com a categoria, lista ordenada com
   os estados, janela de detalhes, estado vazio, carregando e erro; SCSS só com o que for da tela. Rota em
   `app.routes.ts` e teste dela no `app.routes.spec.ts`.
6. `pedido.component.spec.ts` com os testes da seção 3.
7. Build, testes, busca da seção 4 do guia, mutação e navegador.

### Ler antes de começar

- `web/src/app/features/cliente/home/home.component.ts` (e `.html`, `.scss`, `.spec.ts`)
- `web/src/app/features/prestador/hub/hub-prestador.component.spec.ts` (teste das classes globais)
- `web/src/app/features/prestador/gerar-orcamento/gerar-orcamento.component.ts` (busca do pedido por id e
  `voltar()`)
- `web/src/app/features/cliente/solicitar-orcamento/solicitar-orcamento.component.ts` (uso do
  `getCategorias` e o "Categoria › Subcategoria" do campo)
- `web/src/app/shared/pipes/prazo-horas.pipe.ts` e `web/src/app/shared/components/estado-vazio/estado-vazio.component.ts`
- `web/src/app/core/models/solicitacao.model.ts`, `web/src/app/core/models/orcamento.model.ts`,
  `web/src/app/core/models/categoria.model.ts`, `web/src/app/core/services/solicitacoes.service.ts` e
  `web/src/app/core/services/orcamentos.service.ts`
- `web/src/app/app.config.ts`, `web/src/app/app.routes.ts` e `web/src/app/app.routes.spec.ts`
- `web/src/styles/_cards.scss`, `web/src/styles/_etiquetas.scss` e `.agents/docs/guides/front.md`
- `web/src/app/features/vitrine/vitrine.component.html`

### Arquivos previstos

- Criados: `web/src/app/core/locale.ts`; `web/src/app/shared/components/janela/janela.component.ts` (e
  `.html`, `.scss`, `.spec.ts`, se o padrão dos componentes de `shared/` pedir); `web/src/app/features/cliente/pedido/pedido.component.ts`,
  `.html`, `.scss` e `.spec.ts`.
- Alterados: `web/src/app/app.config.ts`; `web/src/app/app.routes.ts` e `app.routes.spec.ts`;
  `web/src/app/core/models/solicitacao.model.ts` e `orcamento.model.ts`;
  `web/src/app/core/services/solicitacoes.service.ts` e `orcamentos.service.ts`;
  `web/src/app/features/cliente/home/home.component.ts` (o mapa `STATUS` compartilhado, a regra status → aba
  do modelo, a aba inicial vinda da URL e a URL trocada com a aba), `home.component.html` (a troca de aba) e
  `home.component.spec.ts` (dois testes novos);
  `web/src/styles/_cards.scss`; `web/src/app/features/vitrine/vitrine.component.html` (card com destaque,
  card esmaecido e a janela); `.agents/docs/guides/front.md` (os dois modificadores, a janela e o valor em
  reais); esta task.

### Não deve mudar

- A API.
- O visual de "Meus pedidos" e o comportamento sem o parâmetro `aba` (abre em "Em aberto"); a home só troca de
  onde vêm o mapa de status e a regra status → aba, e passa a aceitar a aba na URL (revisão do Juno, Q2 A).
- O layout, o menu e as outras rotas.
- O hub, o pedido geral e o fazer orçamento (o `getCategorias` só ganha mais um uso).
- Os componentes de abas e de estado vazio, o pipe `prazoHoras` e as etiquetas.

Precisou alterar um arquivo fora dos previstos, uma dependência, um schema ou um contrato da API?
Pare e avise antes: isso é mudança de escopo e precisa ser aprovada (e registrada nesta task).

### Impacto

- **Contrato da API:** não — usa `nomePrestador` (07), os itens `encerrado` (20) e o `GET /categorias` de hoje.
- **Banco:** não
- **Front:** sim — tela nova e rota `/cliente/pedidos/:id`; a home aceita a aba na URL (`?aba=`); locale pt-BR no app; dois modificadores de card e o
  componente de janela na base; mapas de status do pedido e de estado do orçamento nos modelos.
- **Permissões e segurança:** não — a API continua restringindo o pedido e os orçamentos à dona (403); a
  tela só mostra o erro.
- **Testes existentes que mudam de propósito:** não — `home.component.spec.ts` continua provando os mesmos
  rótulos e tons e as mesmas abas (o mapa e a regra só mudam de arquivo) e ganha um teste da aba vinda da URL;
  `app.routes.spec.ts` ganha um teste e mantém os de hoje.
  Procurado por "STATUS", "Orcamento", "SolicitacoesService", "OrcamentosService", "getCategorias" e
  "cliente/pedidos" nos `.spec.ts`.
- **Documentação:** sim — `.agents/docs/guides/front.md` (modificadores de card, janela, valor com `currency`).

Teste que quebrar e não estiver no eixo de testes é regressão até prova em contrário.

## 3. Como validar o que foi feito

**Antes de começar:** rode as suítes abaixo e anote o resultado no Andamento (o `app.spec.ts` já falha,
"should render title").

| Critério | Teste que prova |
|---|---|
| CA-03 | `pedido.component.spec.ts` — "deve mostrar o pedido com a descrição completa, a categoria, o status e a data (CA-03)" |
| CA-03 | `pedido.component.spec.ts` — "deve mostrar cada orçamento disponível com o nome do prestador, o valor e o prazo (CA-03)" |
| CA-03 | `pedido.component.spec.ts` — "deve abrir a janela do orçamento com a descrição completa e a data de envio (CA-03)" |
| CA-03 | `pedido.component.spec.ts` — "usa as classes globais de página, card e etiqueta (CA-03)" |
| CA-04 | `pedido.component.spec.ts` — "deve avisar que ainda não chegou nenhum orçamento (CA-04)" |
| CA-18 | `pedido.component.spec.ts` — "deve destacar o orçamento aceito no topo e marcar os outros como encerrados (CA-18)" |
| CA-18 | `pedido.component.spec.ts` — "deve mostrar os orçamentos recebidos do pedido cancelado como encerrados (CA-18)" |
| CA-18 | `pedido.component.spec.ts` — "não deve oferecer aceite em nenhum orçamento do pedido encerrado (CA-18)" |

O último já passa hoje (a tela não tem aceite): só prova junto da mutação que acrescenta um botão "Aceitar" em
todo orçamento. Também na suíte, sem critério próprio: a ordem de chegada, o "Prestador" sem nome, a tela sem
a categoria quando ela não é achada, o erro com "Tentar novamente", a janela fechando, e a rota
(`app.routes.spec.ts`, "a tela do pedido abre em /cliente/pedidos/:id"), o "Voltar" para a aba do pedido e a home
abrindo a aba que vem na URL (`home.component.spec.ts`). O componente de janela tem a própria
suíte (abre, fecha pelo "X" e pelo Esc). Valores esperados escritos à mão (ex.: "R$ 1.800,00", com o espaço
que o Angular põe depois do "R$" normalizado no teste; "3 dias"; "Pedreiro › Muros e paredes").

Comandos (Docker `node:22`, da raiz do projeto):

- `rtk docker run --rm -v "$PWD/web":/app -w /app node:22 npx ng build` (depois, apagar `web/dist` pelo
  Docker, porque ele é criado como root)
- `rtk docker run --rm -v "$PWD/web":/app -w /app node:22 npx ng test --watch=false`
- Busca de valores escritos à mão (seção 4 do guia de front) em `web/src/app/features/cliente/pedido` e
  `web/src/app/shared/components/janela`, que deve sair vazia.
- **Mutação manual:** ordem invertida; o aceito fora do topo; o aceito sem destaque; o encerrado sem
  esmaecer; o valor sem o locale (sai "R$1,800.00"); a lista vazia sem o estado vazio; a janela sem a
  descrição completa; um botão "Aceitar" em todo orçamento (8 mutantes; todos devem ser detectados).
- **Checagem manual:** a tela no navegador (desktop e celular), comparada com o desenho do Juno, com a conta
  de demo da cliente, no pedido aberto com orçamento e nos três pedidos encerrados do seed
  (`09-seed-contratos-demo.md`); abrir a janela de um orçamento e fechá-la pelo "X", pelo Esc e clicando fora;
  sem as contas de demo para o agente, fica para a revisão do Juno. O seed não tem orçamento `encerrado` (um
  prestador só): para ver um, cancelar o pedido aberto por `curl` (`PATCH /contrataai-api/solicitacoes/{id}`
  com `status: cancelada`, como na checagem da `20-orcamentos-encerrados-pedido.md`), abrir o pedido
  cancelado na tela e, no fim, rodar o seed de novo
  (`docker exec -e DEMO_SENHA=… contrataai-api-dev npm run seed:demo`).

A task só está concluída com todos os comandos passando e a evidência registrada no fechamento.
"Terminei" sem evidência não conta: se uma checagem não pôde ser feita, diga qual e por quê.

## 4. Andamento

- 2026-12-04 — desbloqueada: `07-nome-prestador-orcamentos.md`, `10-meus-pedidos.md` e
  `20-orcamentos-encerrados-pedido.md` concluídas. Conferido no código da `main` (`9887397f`): o card de "Meus
  pedidos" já aponta para `/cliente/pedidos/:id`, o mapa `STATUS` segue na home, o `Orcamento` do front ainda
  não tem `nomePrestador`, os serviços não têm `buscarPorId` nem `listarDaSolicitacao`, e não há locale
  registrado — a task segue como escrita. A checagem manual ganhou o caso do orçamento `encerrado`, que o seed
  não tem.
- 2026-12-05 — antes de iniciar, o Juno trouxe o desenho da tela (pedido aberto, pedido com orçamento aceito
  e janela de detalhes). Rodada de 2026-12-05: Q1 A (estado em cada orçamento, encerrado esmaecido; revê a Q6),
  Q2 A (janela de detalhes nesta task), Q3 A ("Enviado em" na janela), Q4 A ("MEU PEDIDO", sem o id) e Q5 B
  (categoria nesta tela, pelo `GET /categorias`). Spec e design atualizados; seções 1 a 3 reescritas.
- 2026-12-05 — iniciar: aprovada pelo Juno; branch `feat/juno/fluxo-principal-da-demo-11` criada a partir da `main` no commit de base `17701855`.
- 2026-12-05 — testes antes de começar (Docker `node:22`): `ng test` com 13 suítes passando e 1 falhando
  (`app.spec.ts`, "should render title", já registrada), 80/81 testes.
- 2026-12-05 — revisão do Juno: prazo e valor desalinhados (corrigido); botões de aceite e contrato seguem na
  12 e na 13 (Q1 A); o "Voltar" passa a levar à aba de onde a cliente veio, nesta task (Q1 A, Q2 A); a home
  troca a aba na URL ao trocar de aba (Q1 B da rodada seguinte).
- 2026-12-05 — base de achados da governança (1):

```text
.agents/skills/spec/SKILL.md [AVISO] governanca.skill-pendente pendência: skill 'adr' citada, ainda não existe
```
- 2026-12-05 — encerrada: aprovada pelo Juno; governança sem erro novo (1 antigos).

## 5. Fechamento

- **O que foi feito:** tela do pedido em `/cliente/pedidos/:id` pelo desenho do Juno (cabeçalho com "Voltar",
  "Meu pedido", título e etiqueta de status; card com categoria, data e descrição completa; orçamentos com
  inicial, estado, nome, começo da descrição, prazo e valor em reais; aceito no topo com borda verde; encerrados
  esmaecidos; janela com o orçamento inteiro e "Enviado em"; estado vazio, carregando e erro). Na base: o
  componente `janela` sobre o `<dialog>`, os modificadores `.card--destaque-sucesso` e `.card--esmaecido`, o
  locale pt-BR com BRL, os mapas `STATUS_SOLICITACAO` e `ESTADO_ORCAMENTO` nos modelos, `buscarPorId` e
  `listarDaSolicitacao` nos serviços. Depois da revisão do Juno: o "Voltar" leva à aba de "Meus pedidos" em que o
  pedido aparece (`?aba=` na URL da home, pela regra `abaDoPedido` do modelo), e a home troca o `?aba=` ao
  trocar de aba (`replaceUrl`), para o F5 e o voltar do navegador manterem a aba.
- **Arquivos alterados:** os previstos, mais três fora da lista: `web/src/styles/_variaveis.scss` (variáveis
  `--color-fundo-janela`, `--janela-largura-max` e `--opacity-esmaecido`, pela regra 1 do guia de front: sem
  valor escrito à mão), `web/src/app/shared/components/janela/janela.testing.ts` (simula o `showModal()` e o
  `close()` que o jsdom não tem; usado pelas suítes da janela e da tela) e
  `web/src/app/features/vitrine/vitrine.component.ts` (o `signal` da janela de exemplo e o import do
  componente).
- **Decisões tomadas no caminho:**
  - o tipo `TomEtiqueta` (`'info' | 'sucesso' | 'erro' | 'neutra'`) fica no `solicitacao.model.ts`, ao lado do
    `STATUS_SOLICITACAO`, e o `orcamento.model.ts` o importa: um tipo só para os dois mapas;
  - o `ESTADO_ORCAMENTO` tem também o `cancelado` ("Cancelado", `erro`), para o mapa cobrir o tipo inteiro,
    embora a API não devolva esse status nesta lista;
  - inicial, estado, nome, prazo e valor são um `<ng-template>` usado no card e na janela (uma marcação só);
    dentro do card, que é um `<button>`, só `<span>` (o botão não aceita `<p>` nem `<div>`);
  - a inicial do aceito também fica verde (como no desenho);
  - orçamento sem descrição: o card não mostra a linha do começo, e a janela diz "O prestador não escreveu uma
    descrição.";
  - o `.card--esmaecido` usa `opacity` (0,6): o texto do encerrado fica abaixo de 4,5:1, aceito porque é
    conteúdo inativo (o WCAG dispensa); registrado no guia, para não usar em algo que ainda é ação;
  - prazo e valor numa grade de duas linhas (rótulos na mesma linha, números centralizados na de baixo):
    alinhados pelo pé, o rótulo do prazo descia, porque o valor é maior (revisão do Juno, 2026-12-05);
  - a regra status → aba (`abaDoPedido`, com o tipo `AbaPedidos`) fica no `solicitacao.model.ts`: a home
    filtra por ela e o "Voltar" do pedido a usa; sem o pedido carregado (erro), o "Voltar" vai sem a aba;
  - a home troca a URL só na troca de aba (`[ativa]` + `(ativaChange)` no lugar do `[(ativa)]`), não ao abrir:
    `/cliente/home` sem parâmetro continua como está;
  - carregando e erro repetem as classes `.loading-state` e `.error-state` da home e do hub, no SCSS da tela,
    seguindo o padrão vigente (extrair para a base é outra task).
- **Testes antes de começar:** 13 suítes passando e 1 falhando (`app.spec.ts`, já registrada); 80/81 testes.
- **Testes no fim:** `ng build` ok; `ng test` com 15 suítes passando e 1 falhando (a mesma `app.spec.ts`);
  104/105 testes (eram 80/81): +16 em `pedido.component.spec.ts`, +5 em `janela.component.spec.ts`, +1 em
  `app.routes.spec.ts` e +2 em `home.component.spec.ts`. Busca de valores escritos à mão em `features/cliente/pedido` e
  `shared/components/janela`: vazia. Mutação manual: 13 mutantes, 13 detectados (ordem invertida: 4 testes;
  aceito fora do topo: 1; aceito sem destaque: 1; encerrado sem esmaecer: 2; locale `en-US`: 2; estado vazio
  sem título: 1; janela com a descrição cortada em 40 caracteres: 1; "Aceitar orçamento" em todo card: 1;
  "Voltar" sem a aba: 1; home ignorando a aba da URL: 1; cancelado na aba "Em aberto": 3; troca de aba sem
  mudar a URL: 1; URL trocada com entrada nova no histórico: 1).
- **Evidência por critério:**
  - CA-03 → "deve mostrar o pedido com a descrição completa, a categoria, o status e a data (CA-03)",
    "deve mostrar cada orçamento disponível com o nome do prestador, o valor e o prazo (CA-03)", "deve abrir
    a janela do orçamento com a descrição completa e a data de envio (CA-03)" e "usa as classes globais de
    página, card e etiqueta (CA-03)" passando;
  - CA-04 → "deve avisar que ainda não chegou nenhum orçamento (CA-04)" passando;
  - CA-18 → "deve destacar o orçamento aceito no topo e marcar os outros como encerrados (CA-18)", "deve
    mostrar os orçamentos recebidos do pedido cancelado como encerrados (CA-18)" e "não deve oferecer aceite
    em nenhum orçamento do pedido encerrado (CA-18)" passando (o último só prova junto do mutante do botão
    "Aceitar", detectado).
- **Checagens não feitas:**
  - checagem manual com as contas de demo e o seed (pedido aberto, os três encerrados e o cancelado por
    `curl`): o agente não tem a `DEMO_SENHA`; fica para a revisão do Juno. No lugar, a tela foi aberta no
    navegador (localhost:4200) com as respostas da API simuladas na página (pedido aberto com dois
    orçamentos, depois aceito + encerrado), em desktop (1280×800) e celular (375×812), comparada com o desenho;
    a janela abriu e fechou pelo "X", pelo Esc e clicando fora (na vitrine e na tela);
  - o Esc real só no navegador: no teste, o jsdom não tem o Esc do `<dialog>`, e a suíte da janela simula o
    `close()` que o navegador faz.
- **Ficou para depois:**
  - o botão flutuante "+" que o desenho mostra nesta tela (não estava na task);
  - extrair `.loading-state` e `.error-state` para a base (repetidos em três telas).
- **Commits entregues:**

  ```text
  feat(web): Adiciona a janela e os destaques de card na base visual

  - componente janela sobre o <dialog> nativo, que fecha pelo "X",
    pelo Esc e clicando fora, com o simulador do jsdom para os testes;
  - .card--destaque-sucesso (borda verde) e .card--esmaecido (o que
    não vale mais), com as variáveis novas;
  - cards e janela na vitrine.

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/11-tela-do-pedido.md
  ```

  Arquivos:
  - `web/src/app/shared/components/janela/janela.component.ts`
  - `web/src/app/shared/components/janela/janela.component.html`
  - `web/src/app/shared/components/janela/janela.component.scss`
  - `web/src/app/shared/components/janela/janela.component.spec.ts`
  - `web/src/app/shared/components/janela/janela.testing.ts`
  - `web/src/styles/_cards.scss`
  - `web/src/styles/_variaveis.scss`
  - `web/src/app/features/vitrine/vitrine.component.ts`
  - `web/src/app/features/vitrine/vitrine.component.html`

  ```text
  feat(web): Adiciona a tela do pedido com os orçamentos recebidos

  - /cliente/pedidos/:id com o pedido (categoria, data e descrição
    completa) e os orçamentos: o aceito no topo, com destaque, e os
    outros por ordem de chegada, os encerrados esmaecidos;
  - clicar num orçamento abre a janela com ele inteiro e a data de
    envio;
  - valor em reais pelo locale pt-BR (core/locale.ts);
  - rótulo e tom do status do pedido saem da home para o modelo, e o
    estado do orçamento ganha o mapa dele;
  - buscarPorId e listarDaSolicitacao nos serviços;
  - o Voltar leva à aba de Meus pedidos em que o pedido aparece
    (/cliente/home?aba=encerrados); a home abre a aba da URL e a troca
    na URL ao mudar de aba, para o F5 manter a aba.

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/11-tela-do-pedido.md
  ```

  Arquivos:
  - `web/src/app/features/cliente/pedido/pedido.component.ts`
  - `web/src/app/features/cliente/pedido/pedido.component.html`
  - `web/src/app/features/cliente/pedido/pedido.component.scss`
  - `web/src/app/features/cliente/pedido/pedido.component.spec.ts`
  - `web/src/app/core/locale.ts`
  - `web/src/app/app.config.ts`
  - `web/src/app/app.routes.ts`
  - `web/src/app/app.routes.spec.ts`
  - `web/src/app/core/models/solicitacao.model.ts`
  - `web/src/app/core/models/orcamento.model.ts`
  - `web/src/app/core/services/solicitacoes.service.ts`
  - `web/src/app/core/services/orcamentos.service.ts`
  - `web/src/app/features/cliente/home/home.component.ts`
  - `web/src/app/features/cliente/home/home.component.html`
  - `web/src/app/features/cliente/home/home.component.spec.ts`

  ```text
  docs(agents): Documenta a janela e os destaques de card no guia

  - variantes --destaque-sucesso e --esmaecido do card, com o limite
    do esmaecido (conteúdo inativo);
  - seções da janela e do valor em reais, e os mapas de status nos
    modelos.

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/11-tela-do-pedido.md
  ```

  Arquivos:
  - `.agents/docs/guides/front.md`

  ```text
  docs(solicitacao): Fecha a task da tela do pedido

  - fechamento da task 11 com os testes de antes e depois e a mutação
    manual (13 mutantes, 13 detectados).

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/11-tela-do-pedido.md
  ```

  Arquivos:
  - `.agents/docs/specs/2026-12-01-fluxo-principal-da-demo/tasks/11-tela-do-pedido.md`
