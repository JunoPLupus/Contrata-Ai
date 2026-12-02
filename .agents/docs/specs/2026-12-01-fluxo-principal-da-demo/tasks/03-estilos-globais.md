# Task: Estilos globais por assunto e guia de front

- **Status:** `aberta`
- **Criado em:** 2026-12-02
- **Atualizado em:** 2026-12-02 — criação
- **Tipo:** `refactor`
- **Alcance:** `só front`
- **Modo:** `agente implementa, Juno revisa`
- **Spec:** [spec.md](../spec.md) · [design.md](../design.md)
- **Bloqueada por:** 02-font-awesome.md
- **Branch:** `refactor/juno/fluxo-principal-da-demo-03`

## 1. Contexto e critérios

### Problema

As três telas já consertadas (solicitar orçamento, hub do prestador, fazer orçamento) repetem no próprio SCSS
o cabeçalho da página, o botão, o campo, o card e as etiquetas de status. Cada tela usa medidas diferentes: o
card de formulário tem raio 16px numa e 24px na outra, e o botão principal tem três tamanhos de fonte. Há 16
valores escritos à mão, como `#ef4444` (erro, 5×), `#d97b0d` (hover, 3×), `rgba(243, 147, 32, …)` (sombra
laranja, 6×) e `#15803d` (status). O `:root` de `web/src/styles.scss` não tem cor de erro, de sucesso, de
hover nem escala de espaçamento. As telas novas (tasks 10 a 14) copiariam tudo isso de novo.

### Objetivo

Os estilos globais ficam em arquivos por assunto, e o `styles.scss` só importa. Página, botão, campo, card e
etiqueta viram classes globais. As três telas usam essas classes e variáveis, sem SCSS duplicado e sem cor,
espaçamento ou raio escrito à mão. O comportamento das telas continua o mesmo. O guia
`.agents/docs/guides/front.md` registra o padrão para as próximas telas.

### Referências

- Design, "Decisões técnicas → Fechadas": variáveis CSS, arquivos por assunto, classes globais nos elementos
  nativos.
- Spec, "Entra": base visual, migração das três telas e guia curto de front.
- `.notes/pesquisa-skills.md`: impeccable (modo "Operate"), hallmark (piso: tokens, `:focus-visible`,
  `prefers-reduced-motion`) e web-quality-skills (acessibilidade), como inspiração do guia.

### Critérios de aceite

CA-15 (não-regressão das três telas, agora com as classes globais).

## 2. O que fazer nesta tarefa

### Fica fora

- Layouts, `header-logado`, largura e recuo do conteúdo da página (`04-layout-unico.md`).
- Componentes de abas, menu suspenso e estado vazio (`04-layout-unico.md`, `05-estado-vazio.md`,
  `06-abas.md`). O hub mantém os textos de lista vazia como estão.
- Home da cliente (`10-meus-pedidos.md`), login e cadastro (`15-limpar-login.md`, `16-limpar-cadastro.md`),
  perfil e Meus serviços (fora da spec).
- Renomear o `.card` local de `servicos.component.scss` (Q4): a colisão só é conferida no navegador.
- Stylelint ou qualquer verificação automática de valores escritos à mão (Q5): vai para o estacionamento.

### Decisões

- **Cabeçalho de página e "Voltar" entram na base:** `_pagina.scss` com `.pagina__titulo`,
  `.pagina__subtitulo` e `.pagina__sobretitulo`, e a variante `.btn--voltar`. A largura e o recuo do conteúdo
  ficam com o layout — descartado: deixar local (as tasks 10 a 14 copiariam) — rodada 1 da task, Q1,
  2026-12-02.
- **Etiqueta de status entra na base:** `_etiquetas.scss` com `.etiqueta` e as variantes `--sucesso`, `--info`
  e `--neutra`. Ela substitui `section-badge`, `sol-card__status` e `sol-card__badge-orcada` — descartado:
  deixar para a task 10 (o hub migraria com três etiquetas locais) — rodada 1, Q2, 2026-12-02.
- **Um padrão visual só:** usa os valores mais comuns de hoje (raio do card `--radius-card`, fonte do botão
  0.9375rem). As diferenças de pixel são aceitas e listadas no fechamento para a conferência no navegador —
  descartado: variantes que preservam cada tela (catálogo das inconsistências) — rodada 1, Q3, 2026-12-02.
- **Nomes sem prefixo** (`.btn`, `.card`, `.campo`, `.etiqueta`). Meus serviços, que tem um `.card` local, é
  conferida no navegador e anotada no estacionamento, para quando o conserto dela entrar — descartados:
  prefixo `ca-` (nomes piores por causa de uma tela fora da demo) e renomear o `.card` de Meus serviços (mexe
  em tela fora da spec) — rodada 1, Q4, 2026-12-02.
- **Prova de "nada escrito à mão" por busca:** `rtk grep` de hex, `rgba(` e `px` no SCSS das três telas, na
  seção 3 e no guia — descartado: stylelint no CI (dependência e configuração nova a 8 dias da entrega;
  estacionado) — rodada 1, Q5, 2026-12-02.
- **Nomes das variáveis no padrão do `:root`:** `--color-…`, `--radius-…`, mais `--space-1…` (escala de 4px
  em rem), `--font-size-…`, `--shadow-…` e `--color-error`, `--color-success`, `--color-accent-hover`. As
  classes ficam em português, no BEM das telas (`.campo__rotulo`, `.campo__erro`, `.btn--primario`) —
  padrão vigente (`styles.scss`) e exemplos do design.
- **Ícones:** padrão do Font Awesome (cor `currentColor`, tamanho `1em`, herdados do texto). Só
  `.campo__icone` tem cor própria (`--color-text-secondary`) — fecha o "Ficou para depois" de
  `02-font-awesome.md`.
- **Breakpoints:** variáveis Sass em `_breakpoints.scss`, usadas com `@use 'breakpoints'`. O caminho vem de
  `stylePreprocessorOptions.includePaths: ["src/styles"]` no `angular.json` — descartado: `@use` com caminho
  relativo (`../../../../styles/…`, quebra ao mover a tela) — proposta da abertura, 2026-12-02 (o Juno
  confirma na aprovação).

### Em aberto

nada

### Passos

1. Criar `web/src/styles/` com `_variaveis.scss` (o `:root` atual + as variáveis novas), `_base.scss` (o reset
   e os elementos nativos de hoje), `_breakpoints.scss`, `_pagina.scss`, `_botoes.scss`, `_formularios.scss`,
   `_cards.scss` e `_etiquetas.scss`. O `styles.scss` passa a só importar. No `angular.json`, o
   `includePaths`.
2. Migrar solicitar orçamento: HTML para as classes globais, SCSS só com o que é da tela (grade e layout
   próprios), sem valor escrito à mão.
3. Migrar o hub do prestador, do mesmo jeito.
4. Migrar fazer orçamento, do mesmo jeito.
5. Ajustar os seletores dos testes que citam classes renomeadas e acrescentar um teste por tela que confere
   as classes globais.
6. Escrever o guia `.agents/docs/guides/front.md`: arquivos por assunto, variáveis, classes (com exemplo de
   HTML), ícones, breakpoints, o que fica no SCSS da tela, o comando de conferência e o piso de
   acessibilidade (`:focus-visible`, contraste, `prefers-reduced-motion`).
7. Rodar o build, os testes, a busca da seção 3 e conferir as telas no navegador.

### Ler antes de começar

- `web/src/styles.scss`
- `web/angular.json`
- `web/src/app/features/cliente/solicitar-orcamento/solicitar-orcamento.component.scss`
- `web/src/app/features/prestador/hub/hub-prestador.component.scss`
- `web/src/app/features/prestador/gerar-orcamento/gerar-orcamento.component.scss`
- `web/src/app/features/prestador/hub/hub-prestador.component.spec.ts` (modelo de teste)
- `.notes/pesquisa-skills.md` (inspiração do guia)

### Arquivos previstos

- Criados: `web/src/styles/` (8 parciais do passo 1) e `.agents/docs/guides/front.md`.
- Alterados: `web/src/styles.scss`, `web/angular.json`; `.html`, `.scss` e `.spec.ts` das três telas
  (9 arquivos); `AGENTS.md` (link para o guia novo na seção "Convenções do código", se a governança pedir).

### Não deve mudar

- Comportamento, textos, ícones e chamadas à API das três telas.
- Os `.ts` das três telas.
- Layouts, `header-logado`, home da cliente, login, cadastro, perfil e Meus serviços (nenhum arquivo deles).
- Os valores das variáveis que já existem no `:root` (outras telas dependem deles).

### Impacto

- **Contrato da API:** não
- **Banco:** não
- **Front:** sim — estilos globais por assunto com variáveis novas, classes globais de página, botão, campo,
  card e etiqueta, e as três telas migradas, com pequenas diferenças de pixel aceitas (Q3). Meus serviços
  herda as propriedades do `.card` global que o estilo local não define.
- **Permissões e segurança:** não
- **Testes existentes que mudam de propósito:** sim — só os seletores, sem mudar o que os testes conferem:
  `gerar-orcamento.component.spec.ts` (`.btn-back` no "deve mostrar só o que existe na tela (CA-06)"; e
  `.solicitacao-card`, se a classe mudar) e `hub-prestador.component.spec.ts` (`.sol-card`,
  `.sol-card__desc` e `.error-state`, se as classes mudarem). Procurado por `querySelector` nas três specs;
  `solicitar-orcamento.component.spec.ts` só usa ids, `button[type="submit"]` e `.tipo-toggle` (que já não
  existe).
- **Documentação:** sim — guia novo `.agents/docs/guides/front.md`.

Teste que quebrar e não estiver no eixo de testes é regressão até prova em contrário.

## 3. Como validar o que foi feito

**Antes de começar:** rode as suítes abaixo e anote o resultado no Andamento (o `app.spec.ts` já falha,
"should render title").

| Critério | Teste que prova |
|---|---|
| CA-15 | `solicitar-orcamento.component.spec.ts` — "usa as classes globais de página, botão, campo e card (CA-15)" |
| CA-15 | `hub-prestador.component.spec.ts` — "usa as classes globais de página, botão, card e etiqueta (CA-15)" |
| CA-15 | `gerar-orcamento.component.spec.ts` — "usa as classes globais de página, botão, campo e card (CA-15)" |

Os testes que já existem nas três telas são a outra metade da prova: continuam passando, com mudança só de
seletor (eixo de testes do Impacto).

Comandos (Docker `node:22`, da raiz do projeto):

- `rtk docker run --rm -v "$PWD/web":/app -w /app node:22 npx ng build` (depois, apagar `web/dist` pelo
  Docker, porque ele é criado como root)
- `rtk docker run --rm -v "$PWD/web":/app -w /app node:22 npx ng test --watch=false`
- Busca de valores escritos à mão, que deve sair vazia (fora o `0` e o `1px` de borda, se o guia permitir):
  `rtk grep -nE "#[0-9a-fA-F]{3,6}|rgba?\(|[0-9.]+(px|rem)" web/src/app/features/cliente/solicitar-orcamento web/src/app/features/prestador/hub web/src/app/features/prestador/gerar-orcamento --glob "*.scss"`
- **Mutação manual:** em cada tela, voltar a classe antiga do botão principal (3 mutantes; o teste novo
  da tela deve pegar).
- **Checagem manual:** as três telas no navegador, com as contas de demo (envio do pedido, hub marcando o já
  orçado, envio do orçamento), e Meus serviços, por causa do `.card` global.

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
