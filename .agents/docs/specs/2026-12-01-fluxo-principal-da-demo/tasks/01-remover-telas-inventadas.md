# Task: Remover as telas Finanças e Mensagens

- **Status:** `concluída`
- **Criado em:** 2026-12-01
- **Atualizado em:** 2026-12-01 — concluída (aprovada pelo Juno)
- **Tipo:** `refactor`
- **Alcance:** `só front`
- **Modo:** `agente implementa, Juno revisa`
- **Spec:** [spec.md](../spec.md) · [design.md](../design.md)
- **Bloqueada por:** nenhuma
- **Branch:** `refactor/juno/fluxo-principal-da-demo-01`

## 1. Contexto e critérios

### Problema

As telas Finanças e Mensagens do prestador foram inventadas pela IA e contradizem as regras: o pagamento e a
conversa ficam fora da plataforma (RF13, RF15). Elas ainda têm rota e item no menu do prestador.

### Objetivo

As duas telas deixam de existir: sem pasta, sem rota e sem item no menu do prestador. URL desconhecida (as
duas antigas inclusive) não deixa mais a tela em branco: volta para a tela inicial da área ou para o login.

### Referências

- Spec: "Entra" (remoção de Finanças e Mensagens) e a decisão fechada do menu.

### Critérios de aceite

Nenhum: limpeza pedida pela spec antes da base visual. O critério do menu sem essas telas é provado na task
`04-layout-unico.md`.

## 2. O que fazer nesta tarefa

### Fica fora

- O botão de mensagens do `header-logado` e o card "Ver todas as mensagens" da home da cliente: saem com o
  layout único (`04-layout-unico.md`) e a nova "Meus pedidos" (`10-meus-pedidos.md`).
- Os itens "Cadastrar Serviço" e "Configurações" do menu do prestador (o menu inteiro é refeito na 04).

### Decisões

- Apagar as pastas, não só esconder do menu — descartado: manter sem link (código morto que a base visual
  teria de cobrir) — rodada 2 da spec, 2026-12-01.
- Rotas coringa: `/prestador/**` → hub, `/cliente/**` → home, `**` → login — descartadas: task separada
  (ciclo inteiro por poucas linhas no mesmo arquivo) e tela "Página não encontrada" (tela nova fora do
  escopo) — revisão do Juno, 2026-12-01.

### Em aberto

nada

### Passos

1. Apagar `web/src/app/features/prestador/financas/` e `web/src/app/features/prestador/mensagens/`.
2. Tirar as rotas `financas` e `mensagens` de `app.routes.ts`.
3. Tirar os itens "Mensagens" e "Finanças" de `menuItems` do layout do prestador.
4. Acrescentar as rotas coringa e o teste delas.
5. Rodar o build e os testes do front.

### Ler antes de começar

- `web/src/app/app.routes.ts`
- `web/src/app/shared/layouts/prestador/prestador-layout.component.ts`

### Arquivos previstos

- Apagados: `web/src/app/features/prestador/financas/` (3 arquivos) e `web/src/app/features/prestador/mensagens/`
  (3 arquivos).
- Alterados: `web/src/app/app.routes.ts`, `web/src/app/shared/layouts/prestador/prestador-layout.component.ts`.
- Criado: `web/src/app/app.routes.spec.ts`.

### Não deve mudar

- As demais rotas de `/prestador` e `/cliente`.
- `header-logado` e a home da cliente.

### Impacto

- **Contrato da API:** não
- **Banco:** não
- **Front:** sim — duas telas e suas rotas somem; o menu do prestador perde dois itens; URL desconhecida
  passa a redirecionar.
- **Permissões e segurança:** não
- **Testes existentes que mudam de propósito:** não — nenhum `.spec.ts` cita as duas telas (procurado por
  "financas", "mensagens", "Finanças" e "Mensagens").
- **Documentação:** não

## 3. Como validar o que foi feito

**Antes de começar:** rode as suítes abaixo e anote o resultado no Andamento (o `app.spec.ts` já falha hoje,
"Hello, web").

| Critério | Teste que prova |
|---|---|
| nenhum | build e suíte do front sem regressão; `app.routes.spec.ts` — 3 testes das rotas coringa |

Comandos (em `web/`, pelo Docker `node:22`):

- `rtk docker run --rm -v "$PWD/web":/app -w /app node:22 npx ng build`
- `rtk docker run --rm -v "$PWD/web":/app -w /app node:22 npx ng test --watch=false`
- **Mutação manual:** tirar cada rota coringa (3 mutantes).
- **Checagem manual:** `/prestador/financas` e `/prestador/mensagens` não abrem tela; o menu do prestador não
  mostra os dois itens.

A task só está concluída com todos os comandos passando e a evidência registrada no fechamento.

## 4. Andamento

- 2026-12-01 — iniciar: aprovada pelo Juno; branch `refactor/juno/fluxo-principal-da-demo-01` criada a partir da `main` no commit de base `ac25b9b0`.
- 2026-12-01 — base de achados da governança (1):

```text
.agents/skills/spec/SKILL.md [AVISO] governanca.skill-pendente pendência: skill 'adr' citada, ainda não existe
```

- 2026-12-01 — antes: `ng test` 4 arquivos / 19 testes passando, 1 falha já existente (`app.spec.ts`, "should
  render title"); `ng build` ok.
- 2026-12-01 — pastas, rotas e itens do menu removidos; `rtk grep` por "financas" e "mensagens" nos `.ts` do
  `web/src` não acha mais nada.
- 2026-12-01 — depois: `ng test` igual ao antes (19 passando, a mesma falha); `ng build` ok.
- 2026-12-01 — revisão: o Juno viu tela em branco em `/prestador/mensagens`; a causa é a falta de rota coringa
  (`NG04002`, também em `/qualquer-coisa`). Mudança de escopo aprovada (Q1 A): rotas coringa + teste.
- 2026-12-01 — `ng test` 5 arquivos / 22 testes passando, a mesma falha já existente; `ng build` ok. Mutação:
  3 mutantes (sem cada coringa), 3 mortos.
- 2026-12-01 — encerrada: aprovada pelo Juno; governança sem erro novo (1 antigos).

## 5. Fechamento

- **O que foi feito:** as telas Finanças e Mensagens foram apagadas, com as rotas e os itens no menu do prestador;
  URL desconhecida passou a redirecionar (rotas coringa).
- **Arquivos alterados:** os 6 arquivos apagados, os 2 alterados e o `app.routes.spec.ts` previstos; `spec.md` e `design.md` (status `em andamento`
  gravado pelo `start_task.py`, e a limpeza do login e do cadastro, pedida na revisão) e esta task.
- **Decisões tomadas no caminho:** rotas coringa incluídas nesta task, pedidas na revisão (seção 2, Decisões).
- **Testes antes de começar:** `ng test` 4 arquivos / 19 testes passando, 1 falha já existente
  (`app.spec.ts`, "should render title"); `ng build` ok.
- **Testes no fim:** `ng test` 5 arquivos / 22 testes passando, a mesma falha já existente; `ng build` ok.
  Mutação: 3 mutantes (sem cada rota coringa), 3 mortos.
- **Evidência por critério:** nenhum critério nesta task; build e suíte sem regressão; os 3 testes de
  `app.routes.spec.ts` passando.
- **Checagens não feitas:** o menu do prestador no navegador, que fica para a revisão do Juno.
- **Ficou para depois:** o botão de mensagens do `header-logado` e o card de mensagens da home saem nas tasks
  `04-layout-unico.md` e `10-meus-pedidos.md`; o `app.spec.ts` quebrado continua no estacionamento.
- **Commits entregues:**

  ```text
  fix(web): Redireciona URL desconhecida em vez de deixar a tela em branco

  - /prestador/** volta para o hub, /cliente/** para a home e o resto
    para o login (antes: NG04002 e página vazia).

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/01-remover-telas-inventadas.md
  ```

  Arquivos:
  - `web/src/app/app.routes.ts`
  - `web/src/app/app.routes.spec.ts`

  ```text
  refactor(prestador): Remove as telas Finanças e Mensagens

  - telas inventadas: pagamento e conversa ficam fora da plataforma;
  - saem as pastas, as rotas e os itens no menu do prestador.

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/01-remover-telas-inventadas.md
  ```

  Arquivos:
  - `web/src/app/features/prestador/financas/financas.component.html`
  - `web/src/app/features/prestador/financas/financas.component.scss`
  - `web/src/app/features/prestador/financas/financas.component.ts`
  - `web/src/app/features/prestador/mensagens/mensagens.component.html`
  - `web/src/app/features/prestador/mensagens/mensagens.component.scss`
  - `web/src/app/features/prestador/mensagens/mensagens.component.ts`
  - `web/src/app/app.routes.ts`
  - `web/src/app/shared/layouts/prestador/prestador-layout.component.ts`

  ```text
  docs(prestador): Fecha a task de remover as telas Finanças e Mensagens

  - fechamento da task 01 com os testes de antes e depois.

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/01-remover-telas-inventadas.md
  ```

  Arquivos:
  - `.agents/docs/specs/2026-12-01-fluxo-principal-da-demo/tasks/01-remover-telas-inventadas.md`

  ```text
  docs: Inclui a limpeza do login e do cadastro na spec da demo

  - login e cadastro entram só com a limpeza do que foi inventado,
    nas tasks 15 e 16;
  - notas da 04 e da 10 com o que sai do cabeçalho e da home;
  - spec passa a em andamento (gravado pelo start_task.py).

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/01-remover-telas-inventadas.md
  ```

  Arquivos:
  - `.agents/docs/specs/2026-12-01-fluxo-principal-da-demo/spec.md`
  - `.agents/docs/specs/2026-12-01-fluxo-principal-da-demo/design.md`
