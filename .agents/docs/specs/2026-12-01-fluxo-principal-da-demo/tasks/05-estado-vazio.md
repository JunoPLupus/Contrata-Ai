# Task: Componente de estado vazio

- **Status:** `concluída`
- **Criado em:** 2026-12-03
- **Atualizado em:** 2026-12-03 — concluída (aprovada pelo Juno)
- **Tipo:** `feat`
- **Alcance:** `só front`
- **Modo:** `agente implementa, Juno revisa`
- **Spec:** [spec.md](../spec.md) · [design.md](../design.md)
- **Bloqueada por:** 03-estilos-globais.md
- **Branch:** `feat/juno/fluxo-principal-da-demo-05`

## 1. Contexto e critérios

### Problema

Cada tela escreve a lista vazia do seu jeito: o hub do prestador usa um texto simples (`.section-vazia`), e a
home da cliente, um bloco com emoji e valores escritos à mão. As telas 10, 11 e 14 vão precisar de estado
vazio e copiariam um dos dois. O hub ainda mostra a seção "Pedidos diretos", de um
fluxo (pedido direto) que ficou fora da demo.

### Objetivo

Um componente standalone de estado vazio (ícone opcional, título, texto e ação colocada pela tela), com o
visual da base, usado no hub do prestador. O hub mostra só os pedidos gerais, com o estado vazio quando não
houver nenhum.

### Referências

- Design: "abas, menu suspenso e estado vazio são componentes standalone"; linha da 05 na lista de tasks.
- Spec, "Fica fora": busca de prestadores e pedido direto.
- `03-estilos-globais.md` (comentário no SCSS do hub: "o estado vazio vira componente na task 05") e
  `04-layout-unico.md` (menu suspenso, modelo de componente com `ng-content`).

### Critérios de aceite

Nenhum: o design diz que a 05 não cobre critério. Os critérios de lista vazia são provados pelas tasks que
usam o componente: `10-meus-pedidos.md`, `11-orcamentos-do-pedido.md` e `14-meus-contratos.md`.

## 2. O que fazer nesta tarefa

### Fica fora

- A home da cliente: o bloco "Nenhum pedido por aqui ainda" sai quando ela for reescrita
  (`10-meus-pedidos.md`).
- O estado de carregando e o de erro do hub (`.loading-state`, `.error-state`): não são lista vazia.
- Mudar a API ou o `/solicitacoes/disponiveis`: as diretas continuam vindo, só não aparecem no hub.
- O pedido direto em si (spec, "Fica fora").

### Decisões

- **O hub já usa o componente** — descartado: só criar, com teste próprio (ninguém veria o visual até a 10) —
  rodada 1 da abertura, Q1, 2026-12-03.
- **O hub mostra só os pedidos gerais**: sai a seção "Pedidos diretos" (com a etiqueta "Direto para você" e
  o `.sol-card--direto`), e as solicitações diretas que o `/disponiveis` devolver não aparecem. O pedido
  direto ficou fora da demo e a tela de solicitar já não cria esse tipo — pedido do Juno na resposta da Q1,
  2026-12-03; sem mudança na spec, porque o "Fica fora" dela já tira o pedido direto.
- **Visual:** bloco centralizado com fundo branco e borda (ícone, título, texto e ação), só com variáveis —
  descartado: sem caixa, direto sobre o fundo (some entre muitos cards) — rodada 1, Q2, 2026-12-03.
- **Ícone num círculo:** ícone médio (cerca de 1.5rem) em laranja (`--color-accent`), dentro de um círculo de
  laranja claro (`--color-accent-soft`); sem `icone`, o círculo não aparece — descartados: ícone grande e
  sozinho em cinza (apagado perto do emoji de hoje) e grande em laranja (compete com o botão laranja) —
  rodada 2 da abertura, Q4, 2026-12-03 (o Juno revê depois de ver no navegador).
- **Ação pela tela:** botão ou link dentro do componente (`ng-content`), com as classes `.btn` — descartado:
  `rotuloAcao` + `(acao)` (preso a um botão só; link vira gambiarra) — rodada 1, Q3, 2026-12-03.
- **Entradas:** `titulo` (obrigatório), `texto` e `icone` (Font Awesome), opcionais. O título fica num `<p>`
  com destaque, não num `<h2>`/`<h3>`, para não mexer na hierarquia de títulos da tela — proposta da
  abertura, aceita na rodada 1.
- **Lugar:** `web/src/app/shared/components/estado-vazio/`, como o `menu-suspenso` — padrão da
  `04-layout-unico.md`.
- **No hub:** título "Nenhum pedido disponível" e o texto atual ("Nenhuma solicitação disponível nas suas
  categorias.") como texto, com o ícone `faInbox`; sem ação (o prestador não tem o que fazer além de
  esperar) — proposta desta task.

### Em aberto

nada

### Passos

1. Rodar o `ng test` e o `ng build` e anotar no Andamento (base).
2. Componente `estado-vazio` (`.ts`, `.html`, `.scss`, `.spec.ts`).
3. Hub: tirar a seção "Pedidos diretos" e o código dela (`solicitacoesDiretas`, `.sol-card--direto`), usar o
   estado vazio na lista de gerais e apagar o `.section-vazia`; ajustar os testes do hub.
4. Guia de front: o estado vazio nas peças prontas.
5. Build, testes, busca da seção 4 do guia (componente e hub), mutação e navegador (hub com e sem pedidos).

### Ler antes de começar

- `web/src/app/shared/components/menu-suspenso/menu-suspenso.component.ts` (modelo de componente com
  `ng-content`) e `.spec.ts`
- `web/src/app/features/prestador/hub/hub-prestador.component.ts` (e `.html`, `.scss`, `.spec.ts`)
- `web/src/app/features/cliente/home/home.component.html` (bloco vazio de hoje, referência visual)
- `.agents/docs/guides/front.md`

### Arquivos previstos

- Criados: `web/src/app/shared/components/estado-vazio/` (`.ts`, `.html`, `.scss`, `.spec.ts`).
- Alterados: `hub-prestador.component.ts`, `.html`, `.scss`, `.spec.ts`; `.agents/docs/guides/front.md`;
  `web/src/styles/_variaveis.scss` (só se faltar variável, ex.: tamanho do círculo do ícone); esta task.

### Não deve mudar

- A API e o `SolicitacoesService`; as chamadas do hub (`/solicitacoes/disponiveis` e `/orcamentos`).
- O resto do hub: cards dos pedidos gerais, a marcação "Orçamento enviado", o "Fazer orçamento", o carregando
  e o erro.
- A home da cliente e as outras telas.

Precisou alterar um arquivo fora dos previstos, uma dependência, um schema ou um contrato da API?
Pare e avise antes: isso é mudança de escopo e precisa ser aprovada (e registrada nesta task).

### Impacto

- **Contrato da API:** não
- **Banco:** não
- **Front:** sim — componente novo de estado vazio; o hub perde a seção "Pedidos diretos" e passa a mostrar o
  estado vazio na lista de gerais.
- **Permissões e segurança:** não
- **Testes existentes que mudam de propósito:** sim — em `hub-prestador.component.spec.ts`: "deve mostrar as
  gerais e as diretas vindas de /disponiveis (CA-01)" passa a provar que a direta não aparece; "deve avisar
  quando não há solicitação direta (CA-02)" passa a provar o estado vazio das gerais; "usa as classes globais
  de página, botão, card e etiqueta (CA-15)" perde os casos das diretas e a etiqueta "Direto para você" (os
  CA desses nomes são da `2026-12-01-hub-prestador-dados-reais.md` e da spec do fluxo). Procurado por
  "diretas", "section-vazia" e "Nenhuma solicitação" nos `.spec.ts`.
- **Documentação:** sim — `.agents/docs/guides/front.md` (estado vazio nas peças prontas).

Teste que quebrar e não estiver no eixo de testes é regressão até prova em contrário.

## 3. Como validar o que foi feito

**Antes de começar:** rode as suítes abaixo e anote o resultado no Andamento (o `app.spec.ts` já falha,
"should render title").

| Critério | Teste que prova |
|---|---|
| nenhum | `estado-vazio.component.spec.ts` (título, texto e ícone opcionais, ação projetada) e os testes do hub (eixo de testes do Impacto) |

Comandos (Docker `node:22`, da raiz do projeto):

- `rtk docker run --rm -v "$PWD/web":/app -w /app node:22 npx ng build` (depois, apagar `web/dist` pelo
  Docker, porque ele é criado como root)
- `rtk docker run --rm -v "$PWD/web":/app -w /app node:22 npx ng test --watch=false`
- Busca de valores escritos à mão (seção 4 do guia de front) em `web/src/app/shared/components/estado-vazio`
  e `web/src/app/features/prestador/hub`, que deve sair vazia.
- **Mutação manual:** o hub voltar a mostrar as diretas na lista; o hub sem o estado vazio quando a lista
  está vazia; o componente mostrar o texto mesmo sem `texto`; o círculo aparecer sem `icone` (4 mutantes; todos devem ser detectados).
- **Checagem manual:** o hub no navegador (desktop e celular) com pedidos e sem pedidos, com a conta de demo
  do prestador.

A task só está concluída com todos os comandos passando e a evidência registrada no fechamento.
"Terminei" sem evidência não conta: se uma checagem não pôde ser feita, diga qual e por quê.

## 4. Andamento

- 2026-12-03 — iniciar: aprovada pelo Juno; branch `feat/juno/fluxo-principal-da-demo-05` criada a partir da `main` no commit de base `f5adbab9`.
- 2026-12-03 — base de achados da governança (1):

```text
.agents/skills/spec/SKILL.md [AVISO] governanca.skill-pendente pendência: skill 'adr' citada, ainda não existe
```

- 2026-12-03 — antes: `ng test` 11 arquivos / 60 testes passando, 1 falha já existente (`app.spec.ts`,
  "should render title"); `ng build` ok.
- 2026-12-03 — componente `estado-vazio` (com `--circulo-icone-size` novo); hub só com os pedidos gerais e o
  estado vazio; `.section-vazia` e `.sol-card--direto` apagados; testes do hub ajustados; guia de front.
- 2026-12-03 — depois: `ng test` 12 arquivos / 64 testes passando, a mesma falha já existente; `ng build` ok;
  busca de valores escritos à mão vazia no componente e no hub (saída 1, sem linhas).
- 2026-12-03 — mutação: 4 mutantes (hub volta a mostrar as diretas; hub sem o estado vazio; texto sempre
  aparece; círculo sem ícone), 4 mortos.
- 2026-12-03 — navegador não conferido: o agente não entra com as contas de demo (sem `DEMO_SENHA` no
  `api/.env`, como na `04-layout-unico.md`).
- 2026-12-03 — revisão: o Juno conferiu o hub vazio no navegador com o único pedido aberto do banco de dev
  cancelado direto no Mongo (`seed:demo` não roda sem `DEMO_SENHA`); depois, o pedido voltou para `aberta`.
  Aprovada.
- 2026-12-03 — encerrada: aprovada pelo Juno; governança sem erro novo (1 antigos).

## 5. Fechamento

- **O que foi feito:** componente standalone `<app-estado-vazio>` (ícone opcional num círculo laranja claro,
  título, texto opcional e a ação projetada pela tela) em `shared/components/estado-vazio/`; o hub do
  prestador mostra só os pedidos gerais e usa o estado vazio quando não há nenhum; guia de front com a peça.
- **Arquivos alterados:** os previstos: os 4 arquivos do componente, `.ts`, `.html`, `.scss` e `.spec.ts` do
  hub, `_variaveis.scss` (`--circulo-icone-size`), o guia de front e esta task.
- **Decisões tomadas no caminho:**
  - a área de ação do componente some quando a tela não coloca nada (`:empty`), para não sobrar espaço;
  - o hub troca a grade inteira pelo estado vazio (antes o texto vazio ficava dentro da grade de cards);
  - o título da seção "Pedidos gerais" e a etiqueta "Abertas" continuam, mesmo com uma seção só (Não deve
    mudar).
- **Testes antes de começar:** `ng test` 11 arquivos / 60 testes passando, 1 falha já existente
  (`app.spec.ts`, "should render title"); `ng build` ok.
- **Testes no fim:** `ng test` 12 arquivos / 64 testes passando (eram 60), a mesma falha já existente;
  `ng build` ok; busca de valores escritos à mão vazia. Mutação: 4 mutantes, 4 mortos.
- **Evidência por critério:** nenhum critério nesta task. Passando: os 3 testes de
  `estado-vazio.component.spec.ts`; no hub, "deve mostrar só as gerais vindas de /disponiveis, sem as diretas
  (CA-01)", "deve mostrar o estado vazio quando não há pedido geral, mesmo com diretas (CA-02)", "não mostra o
  estado vazio quando há pedido geral" e "usa as classes globais de página, botão, card e etiqueta (CA-15)"
  sem as diretas (os CA desses nomes são da `2026-12-01-hub-prestador-dados-reais.md` e da spec do fluxo).
- **Checagens não feitas:** o agente não viu o hub no navegador (não entra com as contas de demo); o Juno
  conferiu na revisão, com e sem pedidos.
- **Ficou para depois:** o estado vazio da home da cliente na `10-meus-pedidos.md`; das listas de orçamentos e
  de contratos na `11-orcamentos-do-pedido.md` e na `14-meus-contratos.md`; redesenho simples do hub (sem o título
  "Pedidos gerais" e o subtítulo da seção, com abas), pedido do Juno na revisão: task própria depois da
  `06-abas.md` (estacionamento).
- **Commits entregues:**

  ```text
  feat(web): Adiciona o componente de estado vazio

  - ícone opcional num círculo laranja claro, título, texto opcional
    e a ação colocada pela tela;
  - guia de front com o estado vazio nas peças prontas.

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/05-estado-vazio.md
  ```

  Arquivos:
  - `web/src/app/shared/components/estado-vazio/estado-vazio.component.ts`
  - `web/src/app/shared/components/estado-vazio/estado-vazio.component.html`
  - `web/src/app/shared/components/estado-vazio/estado-vazio.component.scss`
  - `web/src/app/shared/components/estado-vazio/estado-vazio.component.spec.ts`
  - `web/src/styles/_variaveis.scss`
  - `.agents/docs/guides/front.md`

  ```text
  feat(prestador): Mostra só os pedidos gerais no hub, com o estado vazio

  - sai a seção "Pedidos diretos": o pedido direto ficou fora da demo;
  - sem pedido geral, o hub mostra o estado vazio no lugar da grade.

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/05-estado-vazio.md
  ```

  Arquivos:
  - `web/src/app/features/prestador/hub/hub-prestador.component.ts`
  - `web/src/app/features/prestador/hub/hub-prestador.component.html`
  - `web/src/app/features/prestador/hub/hub-prestador.component.scss`
  - `web/src/app/features/prestador/hub/hub-prestador.component.spec.ts`

  ```text
  docs(web): Fecha a task do componente de estado vazio

  - fechamento da task 05 com os testes de antes e depois.

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/05-estado-vazio.md
  ```

  Arquivos:
  - `.agents/docs/specs/2026-12-01-fluxo-principal-da-demo/tasks/05-estado-vazio.md`
