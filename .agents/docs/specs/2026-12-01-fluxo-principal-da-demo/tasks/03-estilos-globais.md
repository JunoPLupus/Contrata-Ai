# Task: Estilos globais por assunto e guia de front

- **Status:** `concluída`
- **Criado em:** 2026-12-02
- **Atualizado em:** 2026-12-02 — concluída (aprovada pelo Juno)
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
| CA-15 | `hub-prestador.component.spec.ts` — "usa o botão global no erro de carregamento (CA-15)" |
| CA-15 | `gerar-orcamento.component.spec.ts` — "usa as classes globais de página, botão, campo e card (CA-15)" |

Os testes que já existem nas três telas são a outra metade da prova: continuam passando, com mudança só de
seletor (eixo de testes do Impacto).

Comandos (Docker `node:22`, da raiz do projeto):

- `rtk docker run --rm -v "$PWD/web":/app -w /app node:22 npx ng build` (depois, apagar `web/dist` pelo
  Docker, porque ele é criado como root)
- `rtk docker run --rm -v "$PWD/web":/app -w /app node:22 npx ng test --watch=false`
- Busca de valores escritos à mão, que deve sair vazia (larguras e grades da tela ficam de fora, regra 4 do
  guia):
  `rtk grep -rnE "#[0-9a-fA-F]{3,6}\b|rgba?\(|(padding|margin|gap|radius|font-size|box-shadow|border)[^;]*[0-9](px|rem|em)" web/src/app/features/cliente/solicitar-orcamento web/src/app/features/prestador/hub web/src/app/features/prestador/gerar-orcamento --include="*.scss"`
- **Mutação manual:** em cada tela, voltar a classe antiga do botão principal (3 mutantes; o teste novo
  da tela deve pegar).
- **Checagem manual:** as três telas no navegador, com as contas de demo (envio do pedido, hub marcando o já
  orçado, envio do orçamento), e Meus serviços, por causa do `.card` global.

A task só está concluída com todos os comandos passando e a evidência registrada no fechamento.
"Terminei" sem evidência não conta: se uma checagem não pôde ser feita, diga qual e por quê.

## 4. Andamento

- 2026-12-02 — iniciar: aprovada pelo Juno; branch `refactor/juno/fluxo-principal-da-demo-03` criada a partir da `main` no commit de base `d9ebb2e7`.
- 2026-12-02 — base de achados da governança (1):

```text
.agents/skills/spec/SKILL.md [AVISO] governanca.skill-pendente pendência: skill 'adr' citada, ainda não existe
```

- 2026-12-02 — antes: `ng test` 6 arquivos / 25 testes passando, 1 falha já existente (`app.spec.ts`, "should
  render title"); `ng build` ok.
- 2026-12-02 — 8 parciais em `web/src/styles/`, `styles.scss` só com `@use`, `includePaths` no `angular.json`;
  as três telas migradas (HTML, SCSS e specs).
- 2026-12-02 — a busca de valores escritos à mão da seção 3 pegava `max-width` e `minmax(300px, …)`, que são
  largura da tela e não espaçamento: busca restrita às propriedades de espaçamento, raio, fonte, sombra e borda.
- 2026-12-02 — mutação: 6 mutantes (botão principal com a classe antiga: 1 em solicitar, 1 em fazer orçamento,
  4 no hub). Na primeira rodada, o do hub sobreviveu (o teste só tinha pedido orçado nos diretos); o teste
  passou a ter um orçado e um não orçado em cada seção, e ganhou um teste para o botão do estado de erro.
  Depois: 6 mortos.
- 2026-12-02 — o dev server falhou com `Can't find stylesheet to import` (`@use 'breakpoints'`): ele só lê o
  `angular.json` ao subir. `docker restart contrataai-web-dev` resolveu; registrado no guia.
- 2026-12-02 — navegador (conta de demo do prestador, que também é cliente): hub, fazer orçamento (com os erros
  de campo) e solicitar orçamento com o visual unificado; Meus serviços sem quebra visível pelo `.card` global.
- 2026-12-02 — depois: `ng test` 6 arquivos / 29 testes passando, a mesma falha já existente; `ng build` ok;
  busca da seção 3 vazia; governança 0 erros, 1 aviso (o mesmo da base).
- 2026-12-02 — na revisão, o Juno pediu mais espaço entre os campos e entre o rótulo e o campo (redesenho dele
  de solicitar orçamento): `.formulario` de `--space-6` para `--space-8` e `.campo` de `--space-2` para
  `--space-3`. O select personalizado (lista aberta com sombra, versão pesquisável e agrupada) não entra aqui:
  vira a task 17 da spec. `ng test` 29 passando, a mesma falha já existente; fazer orçamento conferido no navegador.
- 2026-12-02 — também na revisão: raios passaram de px para rem e breakpoints de px para em (crescem com a
  fonte escolhida no navegador; borda e sombra seguem em px); regra de unidades no guia. Sem mudança visual
  na fonte padrão: no celular (375px), o card de solicitar mantém raio de 24px e o recuo de celular. `ng test`
  29 passando, a mesma falha já existente; `ng build` ok.
- 2026-12-02 — a busca da seção 3 usava `--glob`, opção do ripgrep: o `rtk grep` é o GNU grep, que recusava a
  opção com erro, e a saída sem resultado foi lida como "vazia". Trocada por `-r --include="*.scss"` (aqui e no
  guia) e refeita: vazia de verdade (saída 1, sem linhas).
- 2026-12-02 — também na revisão: o botão principal (43px) era mais baixo que os campos (48px); `.btn--primario`
  ganhou `min-height: var(--control-height)`. Medido no navegador: 48px em solicitar e no estado de erro do
  hub. `ng test` 29 passando, a mesma falha já existente.
- 2026-12-02 — encerrada: aprovada pelo Juno; governança sem erro novo (1 antigos).

## 5. Fechamento

- **O que foi feito:** estilos globais em 8 arquivos por assunto em `web/src/styles/` (variáveis novas de
  erro, sucesso, informação, hover, escala de espaçamento, fontes, sombras e foco; breakpoints em Sass), com
  `styles.scss` só importando; classes globais de página, botão, campo, card e etiqueta; solicitar orçamento,
  hub do prestador e fazer orçamento migrados, sem SCSS duplicado e sem valor escrito à mão; guia
  `.agents/docs/guides/front.md`.
- **Arquivos alterados:** os previstos: os 8 parciais, `styles.scss`, `angular.json`, `.html`, `.scss` e
  `.spec.ts` das três telas, o guia e esta task. O `AGENTS.md` não mudou (a governança não pediu o link do
  guia). Os `.ts` das telas não mudaram.
- **Decisões tomadas no caminho:**
  - busca da seção 3 restrita às propriedades de espaçamento, raio, fonte, sombra e borda: larguras e grades
    são da tela (regra 4 do guia);
  - `sol-card--orcada` removido do hub: só servia para deixar o botão desabilitado cinza, e o
    `.btn--primario:disabled` global agora faz isso em todas as telas;
  - classes mortas apagadas: `tipo-toggle`, `title-accent` (solicitar), `empty-state`, `sol-card__id`,
    `sol-card__badge-orcada` (hub) e `field__suffix` (fazer orçamento);
  - diferenças visuais aceitas pela Q3: título de solicitar orçamento de 2rem para o mesmo tamanho das outras
    telas; card de formulário com borda e raio de 24px (era sombra e 16px em solicitar); recuo dos cards de 24px
    (era 32px, 28px e 20–24px); botão principal com a mesma fonte e o mesmo recuo nas três; desabilitado cinza
    (era laranja apagado em solicitar e fazer orçamento); dica do rótulo ao lado, quebrando linha só se não
    couber (era sempre embaixo em solicitar); seta própria no seletor de unidade do prazo; mensagem de erro do
    hub em vermelho (era laranja); etiqueta "Direto para você" em azul-marinho (era laranja sobre fundo azul);
    sem o recuo extra de 80px no fim de solicitar no celular (não há barra fixa embaixo).
  - espaço maior entre os campos (`--space-8`) e entre o rótulo e o campo (`--space-3`), pedido do Juno na
    revisão;
  - unidades: raio em rem e breakpoint em em (crescem com a fonte do navegador); px só em borda e sombra;
    regra registrada no guia;
  - botão principal com a mesma altura dos campos (`--control-height`), pedido do Juno na revisão;
- **Testes antes de começar:** `ng test` 6 arquivos / 25 testes passando, 1 falha já existente
  (`app.spec.ts`, "should render title"); `ng build` ok.
- **Testes no fim:** `ng test` 6 arquivos / 29 testes passando (eram 25), a mesma falha já existente;
  `ng build` ok; busca da seção 3 vazia. Mutação: 6 mutantes, 6 mortos (1 vivo na primeira rodada, morto
  depois de reforçar o teste do hub).
- **Evidência por critério:** CA-15 → "usa as classes globais de página, botão, campo e card (CA-15)" passando
  em solicitar orçamento e em fazer orçamento; "usa as classes globais de página, botão, card e etiqueta
  (CA-15)" e "usa o botão global no erro de carregamento (CA-15)" passando no hub; os testes antigos das três
  telas passando (só o seletor `.btn-back` → `.btn--voltar` mudou em fazer orçamento).
- **Checagens não feitas:** envio real do pedido e do orçamento no navegador (os testes cobrem; o único pedido
  de demo já estava orçado); telas no tamanho de celular, que ficam para a revisão do Juno.
- **Ficou para depois:** stylelint no CI e o conserto de Meus serviços (estacionamento); componentes de abas,
  menu suspenso e estado vazio nas tasks `04-layout-unico.md`, `05-estado-vazio.md` e `06-abas.md`; recuo e
  largura das páginas no layout único (`04-layout-unico.md`); select personalizado na task 17 da spec.
- **Commits entregues:**

  ```text
  refactor(web): Separa os estilos globais por assunto

  - styles.scss só importa os arquivos de src/styles/: variáveis,
    base, página, botões, formulários, cards e etiquetas;
  - variáveis novas (erro, sucesso, hover, espaçamento, fontes,
    sombras, foco) e breakpoints em Sass, com includePaths no
    angular.json;
  - espaço e raio em rem, breakpoints em em; px só em borda e
    sombra;
  - botão principal com a mesma altura dos campos.

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/03-estilos-globais.md
  ```

  Arquivos:
  - `web/angular.json`
  - `web/src/styles.scss`
  - `web/src/styles/_variaveis.scss`
  - `web/src/styles/_breakpoints.scss`
  - `web/src/styles/_base.scss`
  - `web/src/styles/_pagina.scss`
  - `web/src/styles/_botoes.scss`
  - `web/src/styles/_formularios.scss`
  - `web/src/styles/_cards.scss`
  - `web/src/styles/_etiquetas.scss`

  ```text
  refactor(web): Migra as telas do fluxo para os estilos globais

  - solicitar orçamento, hub do prestador e fazer orçamento usam as
    classes globais e só variáveis, sem SCSS duplicado ou morto;
  - um teste por tela confere as classes globais.

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/03-estilos-globais.md
  ```

  Arquivos:
  - `web/src/app/features/cliente/solicitar-orcamento/solicitar-orcamento.component.html`
  - `web/src/app/features/cliente/solicitar-orcamento/solicitar-orcamento.component.scss`
  - `web/src/app/features/cliente/solicitar-orcamento/solicitar-orcamento.component.spec.ts`
  - `web/src/app/features/prestador/hub/hub-prestador.component.html`
  - `web/src/app/features/prestador/hub/hub-prestador.component.scss`
  - `web/src/app/features/prestador/hub/hub-prestador.component.spec.ts`
  - `web/src/app/features/prestador/gerar-orcamento/gerar-orcamento.component.html`
  - `web/src/app/features/prestador/gerar-orcamento/gerar-orcamento.component.scss`
  - `web/src/app/features/prestador/gerar-orcamento/gerar-orcamento.component.spec.ts`

  ```text
  docs(web): Adiciona o guia de front

  - onde fica cada estilo, regras (só variáveis, unidades, breakpoint
    em Sass, sem redefinir classe global), peças prontas e como
    conferir.

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/03-estilos-globais.md
  ```

  Arquivos:
  - `.agents/docs/guides/front.md`

  ```text
  docs(web): Fecha a task dos estilos globais

  - fechamento da task 03 com os testes de antes e depois.

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/03-estilos-globais.md
  ```

  Arquivos:
  - `.agents/docs/specs/2026-12-01-fluxo-principal-da-demo/tasks/03-estilos-globais.md`
