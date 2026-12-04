# Task: Meus pedidos

- **Status:** `aberta`
- **Criado em:** 2026-12-04
- **Atualizado em:** 2026-12-04 — rodada 2 da abertura (aba "Em aberto", data no card)
- **Tipo:** `feat`
- **Alcance:** `só front`
- **Modo:** `agente implementa, Juno revisa`
- **Spec:** [spec.md](../spec.md) · [design.md](../design.md)
- **Bloqueada por:** 04-layout-unico.md, 05-estado-vazio.md, 06-abas.md, 18-cores-da-base.md, 19-quantidade-orcamentos-pedidos.md
- **Branch:** `feat/juno/fluxo-principal-da-demo-10`

## 1. Contexto e critérios

### Problema

A home da cliente (`/cliente/home`, "Meus Pedidos" no menu) foi gerada por IA: abas que não existem no
produto ("Em andamento", "Histórico"), botões que não fazem nada ("Ver Orçamentos", "Editar Detalhes",
excluir), blocos inventados ("Dica ServiFlow", "Conversas recentes"), o id no card, a categoria como avatar,
emojis e cerca de 600 linhas de SCSS próprio. A quantidade de orçamentos nunca aparece, e o pedido cancelado
cai junto com o encerrado como "concluído".

### Objetivo

"Meus pedidos" mostra os pedidos reais da cliente nas abas "Em aberto" e "Encerrados", com a base visual
(abas, estado vazio, card, etiqueta e botões globais): cada card traz a descrição resumida, o status, a data
e a quantidade de orçamentos, e leva à tela do pedido; o atalho para um novo pedido fica sempre visível.

### Referências

- Spec: decisões do card do pedido, das abas de "Meus pedidos", das etiquetas e do atalho fora do menu;
  desenho do Juno de 2026-12-03, reenviado e redesenhado com a data na abertura desta task, em 2026-12-04
  ("Em aberto" com dois pedidos, "Encerrados" com aceitos e cancelado, e "Em aberto" vazia).
- Design: nota da 10 na lista de tasks (depende da 19, revista nesta abertura); "Perfil ativo = área da
  rota".
- `18-cores-da-base.md`, "Fica fora": as cores do contador de orçamentos (número #044DDE e ícone #3F6FD0
  no desenho) e o botão flutuante ficaram para esta task.
- `web/src/app/features/vitrine/` (abas de "Meus pedidos" com o estado vazio, dados de exemplo) e
  `web/src/app/features/prestador/hub/` (tela modelo da base, com o teste das classes globais).

### Critérios de aceite

CA-01, CA-02, CA-16

## 2. O que fazer nesta tarefa

### Fica fora

- A tela do pedido e a rota `/cliente/pedidos/:id`: `11-tela-do-pedido.md` (até lá, o clique no card cai na
  rota coringa e volta para a home).
- Editar, excluir ou cancelar o pedido pela lista.
- Nome da categoria no card (spec, "Fica fora").
- Mudar a API ou o `SolicitacoesService` além do tipo: `GET /solicitacoes` já devolve `qtdOrcamentos`.
- Apagar a vitrine (estacionamento).

### Decisões

- **O card sempre mostra a quantidade**, que a API manda em todo pedido desde a 19 — descartado: mostrar só
  quando viesse (nota antiga do design) — rodada 1 da abertura, Q1, 2026-12-04; design atualizado (a 10
  passa a depender da 19).
- **Card como link para `/cliente/pedidos/:id`** (`routerLink` no card inteiro); a rota nasce na 11 — 
  descartados: card sem clique até a 11 (a 10 não cumpriria a parte do clique do CA-01) e uma tela
  provisória (código que a 11 jogaria fora) — rodada 1, Q2, 2026-12-04. Mesmo padrão do "Meus Contratos" do
  menu, que já aponta para uma rota da 14.
- **Quantidade como número com ícone**, com `aria-label` por extenso ("3 orçamentos", "1 orçamento", "0
  orçamentos") — descartados: "3 orçamentos" em texto e "Nenhum orçamento" — rodada 1, Q3, 2026-12-04.
- **Ícone e cores do contador, pelo desenho:** ícone `faFileInvoiceDollar` (folha com cifrão); número e
  ícone na cor do status — azul no aberto com orçamentos (número em negrito), verde no aceito, vermelho no
  cancelado — e cinza (`--color-text-secondary`, sem negrito) no aberto com 0. Verde e vermelho usam as
  variáveis das etiquetas (`--color-success`, `--color-error-strong`); o azul do desenho (número #044DDE)
  entra como variável nova `--color-info-strong` em `_variaveis.scss`, com o contraste medido. Número e ícone
  na mesma cor (o desenho usa um tom mais claro no ícone; uma variável a menos) — desenho reenviado,
  2026-12-04 (respondeu a Q6 da rodada 1); o tom único é proposta desta task.
- **Mais recentes primeiro** nas duas abas, pela `dataSolicitacao` — descartados: mais antigos primeiro e a
  ordem da API (implícita) — rodada 1, Q4, 2026-12-04.
- **Atalho de novo pedido:** botão flutuante "+" (sempre visível, com `aria-label` "Fazer novo pedido") e,
  no estado vazio da primeira aba, o botão "Solicitar novo orçamento"; em "Encerrados", só o texto — descartados: só o
  flutuante e um botão no cabeçalho no lugar dele — rodada 1, Q5, 2026-12-04. Os dois levam a
  `/cliente/solicitar-orcamento`.
- **Abas e status:** "Em aberto" (`aberta`) e "Encerrados" (`encerrada` e `cancelada`), com os ícones da
  vitrine (`faFolderOpen`, `faBoxArchive`); etiqueta "Aberto" (`--info`), "Orçamento aceito" (`--sucesso`)
  e "Cancelado" (`--erro`) — spec e desenho; o nome "Em aberto" (no lugar de "Abertos") é da rodada 2 da
  abertura, Q7, 2026-12-04, com a spec atualizada.
- **Data no card, pelo redesenho:** rodapé do card com a data à esquerda (`faCalendar` e `dd/MM/yy`, em
  cinza) e o contador à direita — descartado: card sem data, como no primeiro desenho (o CA-01 pede a data e
  ela distingue pedidos parecidos) — rodada 2, Q8, 2026-12-04.
- **Botão flutuante como variante global `.btn--flutuante`** em `_botoes.scss` (redondo, fixo no canto,
  com sombra), documentada no guia de front — descartado: estilo só na tela (forma e sombra são visual, e o
  guia proíbe redefinir botão na tela) — proposta desta task.
- **Descrição resumida pelo CSS** do `.card__descricao` (até 3 linhas), sem cortar a string no código —
  padrão vigente (hub).
- **Sai o modelo `Pedido`:** apagar `core/models/pedido.model.ts` e `features/cliente/home/data/` (o
  `pedidos.mock.ts` já não é usado); a tela usa a `Solicitacao`, que ganha `qtdOrcamentos?: number` (opcional
  como na API, que só o manda em `GET /solicitacoes`) — proposta desta task (sem código morto).
- **Textos da tela, pelo desenho:** sobretítulo "MINHA CENTRAL" e título "Meus Pedidos"
  (`.pagina__sobretitulo` e `.pagina__titulo`); estado vazio da primeira aba com `faInbox`, "Nenhum pedido
  por aqui ainda", "Que tal solicitar seu primeiro orçamento?" e o botão "+ Solicitar novo orçamento" —
  desenho reenviado, 2026-12-04. Sem desenho, propostos nesta task: estado vazio de "Encerrados" ("Nenhum
  pedido encerrado", "Os pedidos com orçamento aceito ou cancelados aparecem aqui.", sem botão), carregando e
  erro ("Não foi possível carregar seus pedidos.", com "Tentar novamente") como no hub.

### Em aberto

nada

### Passos

1. Rodar o `ng build` e o `ng test` e anotar no Andamento (base).
2. `Solicitacao` com `qtdOrcamentos?`; apagar `pedido.model.ts` e `home/data/`.
3. `.btn--flutuante` em `_botoes.scss` (e na vitrine) e no guia de front.
4. Home reescrita: cabeçalho, `<app-abas>`, cards com etiqueta, data e contador, estado vazio por aba,
   carregando, erro e botão flutuante; SCSS só com o que for da tela.
5. `home.component.spec.ts` novo, com os testes da seção 3.
6. Build, testes, busca da seção 4 do guia, mutação e navegador.

### Ler antes de começar

- `web/src/app/features/cliente/home/home.component.ts` (e `.html`, `.scss`)
- `web/src/app/features/prestador/hub/hub-prestador.component.ts` (e `.html`, `.spec.ts`)
- `web/src/app/features/vitrine/vitrine.component.ts` (e `.html`)
- `web/src/app/shared/components/abas/abas.component.ts` e
  `web/src/app/shared/components/estado-vazio/estado-vazio.component.ts`
- `web/src/app/core/models/solicitacao.model.ts` e `web/src/app/core/services/solicitacoes.service.ts`
- `web/src/styles/_botoes.scss`, `web/src/styles/_etiquetas.scss` e `.agents/docs/guides/front.md`

### Arquivos previstos

- Criados: `web/src/app/features/cliente/home/home.component.spec.ts`.
- Alterados: `home.component.ts`, `.html`, `.scss`; `web/src/app/core/models/solicitacao.model.ts`;
  `web/src/styles/_botoes.scss`; `web/src/styles/_variaveis.scss` (`--color-info-strong`);
  `vitrine.component.html` (exemplo do `.btn--flutuante`); `.agents/docs/guides/front.md`; esta task.
- Apagados: `web/src/app/core/models/pedido.model.ts`; `web/src/app/features/cliente/home/data/pedidos.mock.ts`.

### Não deve mudar

- A API e o `SolicitacoesService` (a chamada a `GET /solicitacoes` continua a mesma).
- As rotas (`app.routes.ts`): `/cliente/home` continua sendo "Meus pedidos"; `/cliente/pedidos/:id` é da 11.
- O layout e o menu; o hub, o pedido geral e o fazer orçamento.
- Os componentes de abas e de estado vazio.

Precisou alterar um arquivo fora dos previstos, uma dependência, um schema ou um contrato da API?
Pare e avise antes: isso é mudança de escopo e precisa ser aprovada (e registrada nesta task).

### Impacto

- **Contrato da API:** não
- **Banco:** não
- **Front:** sim — home da cliente reescrita com dados reais; variante global `.btn--flutuante`; sai o
  modelo `Pedido` e o mock.
- **Permissões e segurança:** não
- **Testes existentes que mudam de propósito:** não — a home não tem `.spec.ts`; `app.routes.spec.ts`,
  `prestador.guard.spec.ts` e `logado-layout.component.spec.ts` só citam a URL `/cliente/home`, que não
  muda. Procurado por "home", "HomeComponent" e "getMinhasSolicitacoes" nos `.spec.ts`.
- **Documentação:** sim — `.agents/docs/guides/front.md` (botão flutuante nas peças prontas).

Teste que quebrar e não estiver no eixo de testes é regressão até prova em contrário.

## 3. Como validar o que foi feito

**Antes de começar:** rode as suítes abaixo e anote o resultado no Andamento (o `app.spec.ts` já falha,
"should render title").

| Critério | Teste que prova |
|---|---|
| CA-01 | `home.component.spec.ts` — "deve listar os abertos em Em aberto e os aceitos e cancelados em Encerrados (CA-01)" |
| CA-01 | `home.component.spec.ts` — "deve mostrar a descrição, o status, a data e a quantidade de orçamentos de cada pedido (CA-01)" |
| CA-01 | `home.component.spec.ts` — "deve levar o card à tela do pedido (CA-01)" |
| CA-01 | `home.component.spec.ts` — "usa as classes globais de página, card, etiqueta e botão (CA-01)" |
| CA-02 | `home.component.spec.ts` — "deve mostrar o estado vazio da aba sem pedidos, com o atalho de novo pedido visível (CA-02)" |
| CA-16 | `home.component.spec.ts` — "deve mostrar o pedido cancelado em Encerrados com o status e a quantidade de orçamentos (CA-16)" |

Também na suíte, sem critério próprio: a ordem (mais recentes primeiro), o "1 orçamento" no singular, o
erro com "Tentar novamente" e a classe de cor do contador (aberto com 0 × com orçamentos). Valores esperados escritos à mão.

Comandos (Docker `node:22`, da raiz do projeto):

- `rtk docker run --rm -v "$PWD/web":/app -w /app node:22 npx ng build` (depois, apagar `web/dist` pelo
  Docker, porque ele é criado como root)
- `rtk docker run --rm -v "$PWD/web":/app -w /app node:22 npx ng test --watch=false`
- Busca de valores escritos à mão (seção 4 do guia de front) em `web/src/app/features/cliente/home`, que deve
  sair vazia.
- **Mutação manual:** o cancelado cair em "Em aberto"; a ordem invertida; o card sem o link; o contador sem a
  quantidade (ou sempre 0); o atalho sumir no estado vazio; o aberto com 0
  ganhar a cor azul (6 mutantes; todos devem ser detectados).
- **Checagem manual:** a home no navegador (desktop e celular), com e sem pedidos em cada aba, com a conta de
  demo da cliente; sem as contas de demo para o agente, fica para a revisão do Juno.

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
