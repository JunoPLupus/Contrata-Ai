# Task: Cores da base visual com contraste

- **Status:** `aberta`
- **Criado em:** 2026-12-03
- **Atualizado em:** 2026-12-03 — criação
- **Tipo:** `feat`
- **Alcance:** `só front`
- **Modo:** `agente implementa, Juno revisa`
- **Spec:** [spec.md](../spec.md) · [design.md](../design.md)
- **Bloqueada por:** 06-abas.md
- **Branch:** `feat/juno/fluxo-principal-da-demo-18`

## 1. Contexto e critérios

### Problema

O botão primário tem texto branco sobre o laranja (`--color-accent`), com contraste de cerca de 2,2:1,
abaixo do piso de 4,5:1 do guia de front. O título da página, a aba ativa, o item ativo do menu e o nome do
logo estão em quase preto, e o desenho de "Meus pedidos" do Juno (2026-12-03) os põe em azul-índigo. A
etiqueta de status não tem tom de erro, e o pedido aberto aparece em verde no hub, enquanto a spec passou a
usar verde para o orçamento aceito e azul para o aberto.

### Objetivo

Texto e ícone do botão primário em azul escuro sobre o laranja; título da página, aba ativa, item ativo do
menu e nome do logo em azul-índigo (#13136F); etiqueta com os tons por significado (aberto azul, aceito
verde, cancelado vermelho) e o hub usando o azul no pedido aberto. Tudo por variáveis, visível na vitrine
junto de um catálogo curto da base (botões, etiquetas, cabeçalho e card).

### Referências

- Spec: decisões fechadas das cores e da etiqueta de status (conversa de 2026-12-03); item "Cores da base
  visual com contraste" em "Entra".
- Design: decisão "Cores com contraste"; nota da 18 na lista de tasks.
- Desenho de "Meus pedidos" do Juno, 2026-12-03 (imagens enviadas na conversa).
- `03-estilos-globais.md` (onde mora cada estilo) e `06-abas.md` (vitrine e aba ativa).

### Critérios de aceite

CA-15

## 2. O que fazer nesta tarefa

### Fica fora

- As cores do contador de orçamentos do card (número #044DDE e ícone #3F6FD0 no desenho) e o botão
  flutuante: são da `10-meus-pedidos.md`.
- Outros textos do desenho (subtítulo, textos do card…): o Juno pede ajuste depois de ver, se quiser (rodada
  1, Q2).
- A home da cliente: é reescrita na 10.
- O redesenho do hub (sem o título e o subtítulo da seção, com abas): só a classe da etiqueta muda aqui.
- Apagar a vitrine (estacionamento).

### Decisões

- **Texto e ícone do botão primário em `--color-navy` sobre o laranja** (também no hover, sobre o
  `--color-accent-hover`); o desabilitado continua cinza — descartado: fundo azul escuro com texto branco (o
  laranja deixaria de ser a cor de ação, e as telas mudariam além do desenho) — rodada 1 da abertura, Q1,
  2026-12-03. A spec dizia "botões em azul escuro", leitura errada do desenho; corrigida na mesma conversa.
- **Azul-índigo novo, `--color-indigo: #13136F`**, no `.pagina__titulo`, na aba ativa do `<app-abas>`, no
  item ativo do menu (`.topo__item--ativo`) e no nome do logo (`.topo__logo-texto`); o traço laranja sob a
  aba e o item ativos continua; os outros textos não mudam — descartados: o `--color-navy` existente nesses
  lugares (não é o azul do desenho) e o índigo fora do item ativo do menu — rodada 1, Q2, 2026-12-03 (o Juno
  pede ajustes nos outros textos depois de ver).
- **Tons da etiqueta por significado:** `--info` (azul) para aberto, `--sucesso` (verde) para aceito ou
  concluído, `--erro` nova (fundo `--color-error-soft`, texto vermelho escuro) para cancelado; `--neutra`
  continua para o que não é status (ex.: o perfil no menu da conta) — spec, decisão da etiqueta, 2026-12-03.
- **Texto da `--erro` numa variável nova, `--color-error-strong`** (vermelho escuro, por volta de #b91c1c):
  o `--color-error` (#ef4444) como texto pequeno sobre o fundo claro fica em cerca de 3,5:1 — proposta desta
  task, a partir do tom escuro do desenho.
- **Hub:** a etiqueta "Abertas" da seção e o status de cada card passam de `etiqueta--sucesso` para
  `etiqueta--info` — spec, "os mesmos tons valem para o pedido aberto no hub".
- **Vitrine com catálogo da base:** além das abas e do estado vazio, mostra o cabeçalho da página, os botões
  (primário, primário desabilitado, voltar), as 4 etiquetas de status e um card — rodada 1, Q3, 2026-12-03 (o
  Juno quer ver os componentes, não só as abas).
- **Contraste conferido com números:** cada par novo (texto sobre fundo) tem a razão medida e registrada no
  Andamento; abaixo de 4,5:1, para e avisa — piso de acessibilidade do guia.

### Em aberto

nada

### Passos

1. Rodar o `ng test` e o `ng build` e anotar no Andamento (base).
2. Variáveis em `_variaveis.scss` (`--color-indigo`, `--color-error-strong`) e as classes globais: texto
   do `.btn--primario`, cor do `.pagina__titulo`, `.etiqueta--erro`.
3. Aba ativa (`abas.component.scss`), item ativo do menu e nome do logo (`logado-layout.component.scss`).
4. Hub: etiquetas para `--info`; ajustar o teste do hub (eixo de testes do Impacto).
5. Vitrine: seções de cabeçalho, botões, etiquetas e card, ao lado das abas.
6. Guia de front: tons da etiqueta, a regra do texto sobre o laranja e as variáveis novas.
7. Build, testes, busca da seção 4 do guia, contraste medido, mutação e navegador (vitrine, hub, pedido
   geral e fazer orçamento, desktop e celular).

### Ler antes de começar

- `web/src/styles/_variaveis.scss`, `web/src/styles/_botoes.scss`, `web/src/styles/_pagina.scss`,
  `web/src/styles/_etiquetas.scss`
- `web/src/app/shared/components/abas/abas.component.scss`
- `web/src/app/shared/layouts/logado/logado-layout.component.scss`
- `web/src/app/features/prestador/hub/hub-prestador.component.html` e `.spec.ts`
- `web/src/app/features/vitrine/vitrine.component.html`
- `.agents/docs/guides/front.md`

### Arquivos previstos

- Alterados: `web/src/styles/_variaveis.scss`, `_botoes.scss`, `_pagina.scss`, `_etiquetas.scss`;
  `abas.component.scss`; `logado-layout.component.scss`; `hub-prestador.component.html` e `.spec.ts`;
  `vitrine.component.ts`, `.html` e `.scss`; `.agents/docs/guides/front.md`; esta task.

### Não deve mudar

- O HTML e o comportamento das telas (fora a classe da etiqueta no hub e a vitrine).
- O laranja (`--color-accent`) como fundo do botão, o traço sob o item ativo e o sobretítulo.
- O avatar do menu (laranja na cliente, navy no prestador, como a `04-layout-unico.md` decidiu).
- A API.

Precisou alterar um arquivo fora dos previstos, uma dependência, um schema ou um contrato da API?
Pare e avise antes: isso é mudança de escopo e precisa ser aprovada (e registrada nesta task).

### Impacto

- **Contrato da API:** não
- **Banco:** não
- **Front:** sim — cores do botão primário, do título, da aba e do item ativos e do logo em todas as telas da
  base; etiqueta `--erro` nova; hub com o aberto em azul; vitrine com o catálogo.
- **Permissões e segurança:** não
- **Testes existentes que mudam de propósito:** sim — em `hub-prestador.component.spec.ts`, "usa as classes
  globais de página, botão, card e etiqueta (CA-15)" passa a esperar `etiqueta--info` no status do card.
  Procurado por "etiqueta--", "btn--primario" e "pagina__titulo" nos `.spec.ts`: os outros testes conferem só
  a presença das classes, que não mudam.
- **Documentação:** sim — `.agents/docs/guides/front.md` (tons da etiqueta, texto sobre o laranja, variáveis
  novas, vitrine).

Teste que quebrar e não estiver no eixo de testes é regressão até prova em contrário.

## 3. Como validar o que foi feito

**Antes de começar:** rode as suítes abaixo e anote o resultado no Andamento (o `app.spec.ts` já falha,
"should render title").

| Critério | Teste que prova |
|---|---|
| CA-15 | `hub-prestador.component.spec.ts` — "usa as classes globais de página, botão, card e etiqueta (CA-15)" |

O CA-15 é de não-regressão: as specs das telas migradas (hub, pedido geral, fazer orçamento) continuam
verdes, e o teste do hub prova a troca da etiqueta. As cores em si não aparecem no teste (o Vitest não
calcula o CSS): a prova delas é o contraste medido e a conferência no navegador.

Comandos (Docker `node:22`, da raiz do projeto):

- `rtk docker run --rm -v "$PWD/web":/app -w /app node:22 npx ng build` (depois, apagar `web/dist` pelo
  Docker, porque ele é criado como root)
- `rtk docker run --rm -v "$PWD/web":/app -w /app node:22 npx ng test --watch=false`
- Busca de valores escritos à mão (seção 4 do guia de front) em `web/src/app/shared/components/abas`,
  `web/src/app/shared/layouts/logado`, `web/src/app/features/prestador/hub` e
  `web/src/app/features/vitrine`, que deve sair vazia.
- **Sem código morto nem duplicado** (pedido do Juno na aprovação, 2026-12-03): cada classe e variável CSS
  tocada, criada ou trocada nesta task tem definição e uso (`rtk grep` em `web/src`, `.html`/`.ts`/`.scss`);
  nenhuma regra repetida entre o global e o componente; o resultado da busca vai para o Andamento.
- **Contraste medido** (fórmula WCAG): `--color-navy` sobre `--color-accent` e sobre `--color-accent-hover`;
  `--color-indigo` sobre branco e sobre o fundo da página; `--color-error-strong` sobre o fundo da
  `--erro`; todos ≥ 4,5:1.
- **Mutação manual:** o hub voltar a `etiqueta--sucesso` no status do card (1 mutante; deve ser detectado).
- **Checagem manual:** a vitrine (`/vitrine`, sem login) no desktop e no celular; o hub, o pedido geral e
  fazer orçamento, com as contas de demo, ficam para a revisão do Juno (o agente não entra com elas).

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
