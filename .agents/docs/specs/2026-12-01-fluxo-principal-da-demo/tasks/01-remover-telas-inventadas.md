# Task: Remover as telas Finanças e Mensagens

- **Status:** `aberta`
- **Criado em:** 2026-12-01
- **Atualizado em:** 2026-12-01 — criação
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

As duas telas deixam de existir: sem pasta, sem rota e sem item no menu do prestador. O resto do front compila
e os testes seguem como estavam.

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

### Em aberto

nada

### Passos

1. Apagar `web/src/app/features/prestador/financas/` e `web/src/app/features/prestador/mensagens/`.
2. Tirar as rotas `financas` e `mensagens` de `app.routes.ts`.
3. Tirar os itens "Mensagens" e "Finanças" de `menuItems` do layout do prestador.
4. Rodar o build e os testes do front.

### Ler antes de começar

- `web/src/app/app.routes.ts`
- `web/src/app/shared/layouts/prestador/prestador-layout.component.ts`

### Arquivos previstos

- Apagados: `web/src/app/features/prestador/financas/` (3 arquivos) e `web/src/app/features/prestador/mensagens/`
  (3 arquivos).
- Alterados: `web/src/app/app.routes.ts`, `web/src/app/shared/layouts/prestador/prestador-layout.component.ts`.

### Não deve mudar

- As demais rotas de `/prestador` e `/cliente`.
- `header-logado` e a home da cliente.

### Impacto

- **Contrato da API:** não
- **Banco:** não
- **Front:** sim — duas telas e suas rotas somem; o menu do prestador perde dois itens.
- **Permissões e segurança:** não
- **Testes existentes que mudam de propósito:** não — nenhum `.spec.ts` cita as duas telas (procurado por
  "financas", "mensagens", "Finanças" e "Mensagens").
- **Documentação:** não

## 3. Como validar o que foi feito

**Antes de começar:** rode as suítes abaixo e anote o resultado no Andamento (o `app.spec.ts` já falha hoje,
"Hello, web").

| Critério | Teste que prova |
|---|---|
| nenhum | build e suíte do front sem regressão |

Comandos (em `web/`, pelo Docker `node:22`):

- `rtk docker run --rm -v "$PWD/web":/app -w /app node:22 npx ng build`
- `rtk docker run --rm -v "$PWD/web":/app -w /app node:22 npx ng test --watch=false`
- **Mutação manual:** não se aplica (nenhuma regra nova).
- **Checagem manual:** `/prestador/financas` e `/prestador/mensagens` não abrem tela; o menu do prestador não
  mostra os dois itens.

A task só está concluída com todos os comandos passando e a evidência registrada no fechamento.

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
