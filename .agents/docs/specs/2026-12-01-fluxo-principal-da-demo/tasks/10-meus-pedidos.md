# Task: Meus pedidos

- **Status:** `concluída`
- **Criado em:** 2026-12-04
- **Atualizado em:** 2026-12-04 — concluída (aprovada pelo Juno)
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
- Apagados: `web/src/app/core/models/pedido.model.ts`; `web/src/app/features/cliente/home/data/pedidos.mock.ts`;
  `web/src/app/core/models/prestador.model.ts` (acrescentado na revisão, 2026-12-04: ficou sem uso).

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

- 2026-12-04 — iniciar: aprovada pelo Juno; branch `feat/juno/fluxo-principal-da-demo-10` criada a partir da `main` no commit de base `d1947352`.
- 2026-12-04 — base de achados da governança (1):

```text
.agents/skills/spec/SKILL.md [AVISO] governanca.skill-pendente pendência: skill 'adr' citada, ainda não existe
```

- 2026-12-04 — testes antes de começar (Docker `node:22`, rodados antes de qualquer edição): `ng build` ok;
  `ng test` com 13 arquivos / 71 testes, 70 passando e 1 falhando (`app.spec.ts`, "should render title", que
  já falhava).
- 2026-12-04 — implementação: `Solicitacao.qtdOrcamentos?`; `--color-info-strong` (#044dde, 6,7:1 sobre o
  branco) e `--botao-flutuante-size`; `.btn--flutuante` em `_botoes.scss`, na vitrine e no guia de front;
  home reescrita (cabeçalho, `<app-abas>`, cards-link com etiqueta, data e contador, estado vazio por aba,
  carregando, erro e botão flutuante); `pedido.model.ts` e `home/data/` apagados; `home.component.spec.ts`
  novo (10 testes).
- 2026-12-04 — o guia de front ainda usava "Abertos" no exemplo das abas: passou a "Em aberto" (spec
  atualizada na abertura) e o modelo das abas passou a ser a home, a tela real.
- 2026-12-04 — achado: com o `pedido.model.ts` apagado, o `core/models/prestador.model.ts` ficou sem nenhum
  uso (só ele o importava). Fora dos arquivos previstos: não apaguei; perguntado ao Juno na revisão.
- 2026-12-04 — revisão do Juno: aprovou apagar o `prestador.model.ts` (veio do front gerado no #36, só o
  `Pedido` o usava e o formato, com `_id` e `id_usuario`, não é o da API). Apagado; `ng build` e `ng test`
  rodados de novo (resultado no fechamento).
- 2026-12-04 — testes no fim: `ng build` ok; `ng test` com 14 arquivos / 81 testes, 80 passando e a mesma
  falha antiga do `app.spec.ts`; os 10 da home passando. Busca da seção 4 do guia em
  `web/src/app/features/cliente/home`: vazia.
- 2026-12-04 — mutação manual (um por vez, só a suíte da home, arquivo restaurado depois): cancelado em "Em
  aberto" → falham CA-01 e CA-16; ordem invertida → falham CA-01, a ordem e a cor; card sem link → falha o do
  link (CA-01); contador sempre 0 → falham CA-01, CA-16 e a cor; sem o botão do estado vazio → falha CA-02;
  aberto com 0 em azul → falha o da cor; sem o link do botão flutuante (extra) → falha CA-02. 7 mutantes, 7
  detectados.
- 2026-12-04 — checagem no navegador: subi o `contrataai-web-dev` (parado desde o reboot) e a vitrine mostra
  o `.btn--flutuante` redondo, laranja, com o "+" navy no canto. A home precisa de login: fica para o Juno.
- 2026-12-04 — revisão do Juno: o card parecia "espremido"; no desenho, a lista tem 3 colunas de mesma
  largura e altura. A grade (`auto-fill` com mínimo de 18rem, que abria 4 colunas ou mais) passou a 3 colunas
  iguais com `grid-auto-rows: 1fr`; 2 colunas até o `$tablet` e 1 no celular. `ng build` ok, `ng test` igual
  (81 testes, 80 passando, a falha antiga), busca do guia vazia.
- 2026-12-04 — encerrada: aprovada pelo Juno; governança sem erro novo (1 antigos).

## 5. Fechamento

- **O que foi feito:** "Meus pedidos" (`/cliente/home`) mostra os pedidos reais da cliente nas abas "Em
  aberto" e "Encerrados", mais recentes primeiro. Cada card é um link para `/cliente/pedidos/:id` (rota da
  11), com a etiqueta do status, a descrição, a data (`dd/MM/yy`) e o contador de orçamentos na cor do status
  (cinza no aberto sem orçamento). Estado vazio por aba (o de "Em aberto" com "Solicitar novo orçamento"),
  carregando, erro com "Tentar novamente" e o botão flutuante "+", sempre visível. Saíram os blocos
  inventados, o modelo `Pedido` e o mock.
- **Arquivos alterados:** os previstos: `home.component.ts`, `.html`, `.scss` e `.spec.ts` (novo);
  `solicitacao.model.ts`; `_botoes.scss`; `_variaveis.scss`; `vitrine.component.html`;
  `.agents/docs/guides/front.md`; esta task; apagados `pedido.model.ts`, `home/data/pedidos.mock.ts` e, fora
  dos previstos com a aprovação do Juno, `prestador.model.ts` (ficou sem uso).
- **Decisões tomadas no caminho:** cabeçalho fica visível também no carregando e no erro; a quantidade vai
  ao leitor de tela por `role="img"` com `aria-label` ("3 orçamentos"); o texto do erro usa o
  `--color-error-strong` (contraste), não o `--color-error` do hub; o guia de front passou a usar "Em aberto"
  e a home como modelo das abas; teste extra de CA-02 para o estado vazio de "Encerrados" (sem botão); na
  revisão, a lista passou a 3 colunas iguais, com todas as linhas da mesma altura (desenho do Juno); o
  `prestador.model.ts`, sem uso depois de apagar o `Pedido`, foi apagado com a aprovação do Juno.
- **Testes antes de começar:** `ng build` ok; `ng test` 13 arquivos / 71 testes, 70 passando, 1 falha antiga
  (`app.spec.ts`, "should render title").
- **Testes no fim:** `ng build` ok; `ng test` 14 arquivos / 81 testes, 80 passando, a mesma falha antiga;
  busca do guia vazia; mutação manual: 7 mutantes, 7 detectados. Rodados de novo depois da grade de 3
  colunas e de apagar o `prestador.model.ts`: build ok e os mesmos números.
- **Evidência por critério:** CA-01 → "deve listar os abertos em Em aberto e os aceitos e cancelados em
  Encerrados (CA-01)", "deve mostrar a descrição, o status, a data e a quantidade de orçamentos de cada pedido
  (CA-01)", "deve levar o card à tela do pedido (CA-01)" e "usa as classes globais de página, card, etiqueta e
  botão (CA-01)" passando; CA-02 → "deve mostrar o estado vazio da aba sem pedidos, com o atalho de novo
  pedido visível (CA-02)" passando; CA-16 → "deve mostrar o pedido cancelado em Encerrados com o status e a
  quantidade de orçamentos (CA-16)" passando.
- **Checagens não feitas:** nenhuma. A home no navegador foi conferida pelo Juno com a conta de demo da
  cliente (3 colunas iguais, descrição cortada na 3ª linha, contador cinza no 0 e azul no 1).
- **Ficou para depois:** a tela do pedido e a rota `/cliente/pedidos/:id` (`11-tela-do-pedido.md`); aumentar
  o limite da descrição junto do título/resumo (estacionamento); a vitrine ainda chama a aba de "Abertos" (sai
  quando a vitrine for apagada, estacionamento).
- **Commits entregues:**

  ```text
  feat(web): Mostra os pedidos reais da cliente em Meus pedidos

  - abas "Em aberto" e "Encerrados", mais recentes primeiro, com
    estado vazio por aba;
  - card como link para a tela do pedido, com etiqueta do status,
    descrição, data e quantidade de orçamentos na cor do status;
  - botão flutuante de novo pedido (.btn--flutuante na base visual);
  - saem os blocos inventados, o mock e os modelos Pedido e
    Prestador (sem uso).

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/10-meus-pedidos.md
  ```

  Arquivos:
  - `web/src/app/features/cliente/home/home.component.ts`
  - `web/src/app/features/cliente/home/home.component.html`
  - `web/src/app/features/cliente/home/home.component.scss`
  - `web/src/app/features/cliente/home/home.component.spec.ts`
  - `web/src/app/features/cliente/home/data/pedidos.mock.ts` (apagado)
  - `web/src/app/core/models/pedido.model.ts` (apagado)
  - `web/src/app/core/models/prestador.model.ts` (apagado)
  - `web/src/app/core/models/solicitacao.model.ts`
  - `web/src/styles/_botoes.scss`
  - `web/src/styles/_variaveis.scss`
  - `web/src/app/features/vitrine/vitrine.component.html`

  ```text
  docs(agents): Documenta o botão flutuante no guia de front

  - .btn--flutuante na tabela de botões;
  - exemplo das abas com "Em aberto", e a home como modelo.

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/10-meus-pedidos.md
  ```

  Arquivos:
  - `.agents/docs/guides/front.md`

  ```text
  docs(solicitacao): Fecha a task de Meus pedidos

  - fechamento da task 10 com os testes de antes e depois e a
    mutação manual (7 mutantes, 7 detectados).

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/10-meus-pedidos.md
  ```

  Arquivos:
  - `.agents/docs/specs/2026-12-01-fluxo-principal-da-demo/tasks/10-meus-pedidos.md`
