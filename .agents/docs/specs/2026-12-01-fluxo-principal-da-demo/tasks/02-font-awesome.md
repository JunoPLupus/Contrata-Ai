# Task: Font Awesome nas telas do fluxo

- **Status:** `aberta`
- **Criado em:** 2026-12-02
- **Atualizado em:** 2026-12-02 — criação
- **Tipo:** `refactor`
- **Alcance:** `só front`
- **Modo:** `agente implementa, Juno revisa`
- **Spec:** [spec.md](../spec.md) · [design.md](../design.md)
- **Bloqueada por:** nenhuma
- **Branch:** `refactor/juno/fluxo-principal-da-demo-02`

## 1. Contexto e critérios

### Problema

As três telas já consertadas usam emojis (🏷️ 🔖 📅 📄 🗓️) e SVGs escritos à mão (voltar, enviar) como ícones:
cada sistema operacional desenha o emoji de um jeito, e não há uma biblioteca única.

### Objetivo

Font Awesome instalado, e as três telas (solicitar orçamento, hub do prestador, fazer orçamento) usando só
ícones dele, com o mesmo comportamento de antes.

### Referências

- Design: "Externas" (`@fortawesome/angular-fontawesome`) e a tabela de tasks (02 cobre CA-15).
- Versão: a 5.x do `angular-fontawesome` exige Angular 22; a **4.0.0** é a da Angular 21 (peer
  `@angular/core ^21.0.0`, depende de `@fortawesome/fontawesome-svg-core ^7.1.0`).

### Critérios de aceite

CA-15 (não-regressão das três telas, agora com os ícones da biblioteca).

## 2. O que fazer nesta tarefa

### Fica fora

- Ícones dos layouts e do `header-logado` (saem na `04-layout-unico.md`, que já nasce com Font Awesome).
- Home da cliente, login, cadastro, perfil e serviços (fora do fluxo ou com task própria).
- Cores, tamanhos e espaçamentos dos ícones além do necessário para substituir (base de estilos é a 03).

### Decisões

- `@fortawesome/angular-fontawesome@^4.0.0` + `@fortawesome/fontawesome-svg-core@^7.3.1` +
  `@fortawesome/free-solid-svg-icons@^7.3.1`, importando ícone a ícone no componente (só o que é usado vai
  para o bundle) — descartados: kit por CDN (dependência de rede e da conta do Font Awesome) e
  `angular-fontawesome` 5.x (exige Angular 22) — design, 2026-12-01; versão conferida no npm em 2026-12-02.
- Troca proposta (o Juno confirma na revisão): categoria 🏷️ → `faTag`; subcategoria 🔖 → `faTags`; data 📅 →
  `faCalendarDays`; descrição 📄 → `faFileLines`; prazo 🗓️ → `faClock`; voltar (SVG) → `faArrowLeft`; enviar
  (SVG) → `faPaperPlane`.

### Em aberto

nada

### Passos

1. Instalar os três pacotes (`npm install`, pelo Docker `node:22`).
2. Em cada uma das três telas: importar `FaIconComponent`, expor os ícones usados e trocar emoji/SVG por
   `<fa-icon>`.
3. Um teste por tela: os ícones são do Font Awesome e não sobra emoji.
4. Rodar build e testes.

### Ler antes de começar

- `web/src/app/features/cliente/solicitar-orcamento/solicitar-orcamento.component.html`
- `web/src/app/features/prestador/hub/hub-prestador.component.html`
- `web/src/app/features/prestador/gerar-orcamento/gerar-orcamento.component.html`
- `web/src/app/features/prestador/hub/hub-prestador.component.spec.ts` (modelo de teste)

### Arquivos previstos

- `web/package.json`, `web/package-lock.json`
- `.ts`, `.html` e `.spec.ts` das três telas (9 arquivos)
- `.scss` das três telas, só se a troca exigir ajuste (ex.: `.field__icon`)

### Não deve mudar

- Comportamento, textos e chamadas à API das três telas.
- Layouts, `header-logado` e as outras telas.

### Impacto

- **Contrato da API:** não
- **Banco:** não
- **Front:** sim — dependência nova (Font Awesome) e ícones das três telas.
- **Permissões e segurança:** não
- **Testes existentes que mudam de propósito:** não — nenhum teste das três telas procura emoji ou SVG
  (procurado por "svg", "📅" e "field__icon" nos `.spec.ts`).
- **Documentação:** não (o guia de front nasce na 03).

## 3. Como validar o que foi feito

**Antes de começar:** rode as suítes abaixo e anote o resultado no Andamento.

| Critério | Teste que prova |
|---|---|
| CA-15 | `solicitar-orcamento.component.spec.ts` — "usa os ícones do Font Awesome, sem emoji (CA-15)" |
| CA-15 | `hub-prestador.component.spec.ts` — "usa os ícones do Font Awesome, sem emoji (CA-15)" |
| CA-15 | `gerar-orcamento.component.spec.ts` — "usa os ícones do Font Awesome, sem emoji (CA-15)" |

Os testes que já existem nas três telas são a outra metade da prova: continuam passando sem mudança.

Comandos (Docker `node:22`, em `web/`):

- `rtk docker run --rm -v "$PWD/web":/app -w /app node:22 npx ng build`
- `rtk docker run --rm -v "$PWD/web":/app -w /app node:22 npx ng test --watch=false`
- **Mutação manual:** devolver um emoji em cada tela (3 mutantes).
- **Checagem manual:** as três telas no navegador, com os ícones no lugar.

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
