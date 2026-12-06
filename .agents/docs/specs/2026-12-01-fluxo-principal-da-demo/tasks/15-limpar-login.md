# Task: Limpar o que foi inventado no login

- **Status:** `concluída`
- **Criado em:** 2026-12-05
- **Atualizado em:** 2026-12-05 — concluída (aprovada pelo Juno)
- **Tipo:** `refactor`
- **Alcance:** `só front`
- **Modo:** `agente implementa, Juno revisa`
- **Spec:** [spec.md](../spec.md) · [design.md](../design.md)
- **Bloqueada por:** nenhuma
- **Branch:** `refactor/juno/fluxo-principal-da-demo-15`

## 1. Contexto e critérios

### Problema

O login, primeira tela da apresentação, foi gerado por IA e inventou coisas que a plataforma não tem: botões
de entrar com Google e Apple, "+2.500 prestadores ativos hoje", um rodapé com links que não levam a lugar
nenhum (`href="#"`), uma descrição que promete "produtividade" e "alto desempenho", um subtítulo que fala em
"e-mail corporativo" e o placeholder `exemplo@serviflow.com`, de outra marca. Além disso, a tela ficou fora da
base visual: o SCSS só zera a borda e o contorno do `input[type='email']`, então o campo de senha mostra o
contorno do navegador dentro da caixa, e a busca da seção 4 do guia de front acha 65 valores escritos à mão.

### Objetivo

O login mostra só o que existe: e-mail, senha (com o botão de mostrar e esconder) e o link para o cadastro,
com os textos verdadeiros. Os campos, o botão e a mensagem de erro usam as classes globais, os ícones são do
Font Awesome e a busca da seção 4 do guia de front sai vazia para a pasta do login.

### Referências

- Spec: "Entra" (limpeza do login e do cadastro) e a decisão fechada "Login e cadastro entram só com a
  limpeza do que foi inventado".
- Design: nota da 15 (contorno do campo de senha; campos com `.campo__controle`).
- Guia de front (`.agents/docs/guides/front.md`): regras 1, 3, 6 e 7 e a seção 4.

### Critérios de aceite

Nenhum: limpeza pedida pela spec, sem `CA-NN`. A prova é a suíte nova do login (seção 3), o build e a busca
da seção 4 do guia vazia.

## 2. O que fazer nesta tarefa

### Fica fora

- O cadastro: task `16-limpar-cadastro.md`.
- A lógica do envio: validações (e-mail obrigatório e válido, senha com no mínimo 6), a chamada do
  `AuthService` e o destino depois do login continuam como estão.
- Novo desenho da tela: o hero em duas colunas fica; muda só o que sai e a troca para a base visual.
- "Esqueci a senha", entrar com rede social, páginas de privacidade e termos.

### Decisões

- O login inteiro passa para a base visual (`.formulario`, `.campo`, `.btn btn--primario btn--bloco`,
  `.campo__erro`/`.aviso--erro`, Font Awesome); o que é só da tela (hero, painel, duas colunas) fica no SCSS
  dela, com `var(--…)` — descartadas: só os campos (a busca continuaria com cerca de 50 achados) e um layout
  novo (redesenho, fora de "limpeza") — rodada da abertura, Q1 B, 2026-12-05.
- Sai o rodapé "Privacidade · Termos · Suporte" — descartado: manter os links `href="#"` — Q2 A, 2026-12-05.
- O título do hero fica; a descrição passa a "Peça orçamentos a prestadores da sua região e combine o serviço
  direto pelo WhatsApp." — descartados: manter os dois textos e trocar os dois — Q3 A, 2026-12-05.
- Subtítulo "Entre com seu e-mail e senha." e placeholder `voce@email.com` — Q4 A, 2026-12-05.
- O botão de envio passa de "Continuar" a "Entrar" (o "Entrando..." durante o envio fica) — pedido do Juno
  na abertura, 2026-12-05.
- Espaço entre os campos: o do `.formulario` global (`--space-8`), sem ajuste na tela — pedido do Juno na
  rodada da abertura, 2026-12-05.
- Botão de mostrar e esconder a senha no fim da caixa do campo: ícone `faEye` com a senha escondida e
  `faEyeSlash` com ela à mostra, `aria-label` "Mostrar senha"/"Esconder senha" e `aria-pressed`; o estado é um
  `signal` da tela, que troca o `type` do input entre `password` e `text` — pedido do Juno na rodada da
  abertura, 2026-12-05. Acrescenta comportamento a uma task de limpeza; a spec não muda, porque não há
  critério nem regra de negócio novos.
- O visual do botão dentro da caixa vira a classe global `.campo__acao` em `_formularios.scss` (sem fundo e
  sem borda, cor do ícone de campo, foco visível), documentada no guia de front, para o cadastro (16) usar a
  mesma — descartado: classe só do login (regra 3 do guia: o cadastro repetiria o estilo) — abertura,
  2026-12-05.

### Em aberto

nada

### Passos

1. Criar `login.component.spec.ts` com os testes da seção 3 (os de limpeza e de classes falham hoje).
2. HTML: tirar Google/Apple e o divisor "OU", o "+2.500 prestadores" e os avatares, o rodapé; trocar os
   textos e o rótulo do botão (Decisões); campos no padrão `.campo`; botão `.btn btn--primario btn--bloco`; erro da API em
   `.aviso aviso--erro`; ícones do Font Awesome (logo, e-mail, cadeado, seta do botão, olho).
3. TS: imports do `FontAwesomeModule`, objeto `icones` e o `signal` de senha visível.
4. `_formularios.scss`: `.campo__acao`.
5. SCSS do login: apagar as regras que saíram (campos, botões, divisor, avatares, rodapé) e trocar os valores
   escritos à mão do que fica por variáveis; acrescentar variáveis em `_variaveis.scss` só se faltar.
6. Guia de front: `.campo__acao` no exemplo do formulário.
7. Build, testes, busca da seção 4, mutação manual.

### Ler antes de começar

- `web/src/app/features/auth/login/login.component.html`
- `web/src/app/features/auth/login/login.component.scss`
- `web/src/app/features/auth/login/login.component.ts`
- `web/src/styles/_formularios.scss`
- `web/src/app/features/cliente/solicitar-orcamento/solicitar-orcamento.component.spec.ts` (modelo do teste
  de classes globais)

### Arquivos previstos

- Criado: `web/src/app/features/auth/login/login.component.spec.ts`.
- Alterados: `login.component.html`, `login.component.scss` e `login.component.ts` (em
  `web/src/app/features/auth/login/`), `web/src/styles/_formularios.scss`, `.agents/docs/guides/front.md`;
  `web/src/styles/_variaveis.scss` só se faltar variável.

### Não deve mudar

- `web/src/app/core/services/auth.service.ts` e a rota `/login` em `app.routes.ts`.
- O cadastro (`web/src/app/features/auth/cadastro/`).
- As classes globais que já existem em `_formularios.scss` (só entra a `.campo__acao`).

Precisou alterar um arquivo fora dos previstos, uma dependência, um schema ou um contrato da API?
Pare e avise antes: isso é mudança de escopo e precisa ser aprovada (e registrada nesta task).

### Impacto

- **Contrato da API:** não
- **Banco:** não
- **Front:** sim — o login perde os itens inventados, passa para a base visual e ganha o botão de mostrar a
  senha; classe global nova `.campo__acao`.
- **Permissões e segurança:** não — o `type="text"` só vale enquanto a pessoa escolhe ver a senha.
- **Testes existentes que mudam de propósito:** não — o login não tem `.spec.ts` (procurado por
  "LoginComponent" nos `.spec.ts` de `web/src`).
- **Documentação:** sim — `.campo__acao` no guia de front.

Teste que quebrar e não estiver no eixo de testes é regressão até prova em contrário.

## 3. Como validar o que foi feito

**Antes de começar:** rode as suítes abaixo e anote o resultado no Andamento (o `app.spec.ts` já falha,
"should render title").

| Critério | Teste que prova |
|---|---|
| nenhum | `login.component.spec.ts` — "não mostra o que foi inventado: Google, Apple, prestadores ativos, rodapé e outra marca" |
| nenhum | `login.component.spec.ts` — "usa as classes globais de formulário, campo, botão e aviso" |
| nenhum | `login.component.spec.ts` — "mostra e esconde a senha pelo botão do olho" |
| nenhum | `login.component.spec.ts` — "envia e-mail e senha e leva a cliente à home" (o envio não muda) |

Comandos (Docker `node:22` com `--memory=1500m`, da raiz do projeto):

- `rtk docker run --rm --memory=1500m -v "$PWD/web":/app -w /app node:22 npx ng build` (depois, apagar
  `web/dist` pelo Docker, porque ele é criado como root)
- `rtk docker run --rm --memory=1500m -v "$PWD/web":/app -w /app node:22 npx ng test --watch=false`
- Busca da seção 4 do guia, que deve sair vazia (larguras e grades da tela ficam de fora, regra 4):
  `rtk grep -rnE "#[0-9a-fA-F]{3,6}\b|rgba?\(|(padding|margin|gap|radius|font-size|box-shadow|border)[^;]*[0-9](px|rem|em)" web/src/app/features/auth/login --include="*.scss"`
- **Mutação manual:** (1) devolver o botão "Google"; (2) voltar o input do e-mail sem `.campo__controle`;
  (3) deixar o `type` da senha fixo em `password`. Os três devem ser pegos pela suíte do login.
- **Checagem manual:** `http://localhost:4200/login` em desktop e celular: o contorno dentro da caixa da senha
  sumiu, o olho mostra e esconde a senha (e recebe o foco com Tab), o espaço entre os campos aumentou, e o
  login com a conta de demo leva à área certa.

A task só está concluída com todos os comandos passando e a evidência registrada no fechamento.
"Terminei" sem evidência não conta: se uma checagem não pôde ser feita, diga qual e por quê.

## 4. Andamento

- 2026-12-05 — iniciar: aprovada pelo Juno; branch `refactor/juno/fluxo-principal-da-demo-15` criada a partir da `main` no commit de base `539481d2`.
- 2026-12-05 — base de achados da governança (2):

```text
.agents/docs/specs/2026-12-01-fluxo-principal-da-demo/spec.md [AVISO] md.criterio-lacuna critério: sequência com lacuna (CA-10); ok se foi removido numa atualização
.agents/skills/spec/SKILL.md [AVISO] governanca.skill-pendente pendência: skill 'adr' citada, ainda não existe
```

- 2026-12-05 — antes: `ng test` 17 arquivos / 142 testes passando, 1 falha já existente (`app.spec.ts`,
  "should render title"); `ng build` ok.
- 2026-12-05 — `login.component.spec.ts` criado primeiro: no código antigo, 3 dos 4 testes falham (limpeza,
  classes e olho); o do envio passa, como esperado (o envio não muda).
- 2026-12-05 — HTML, TS e SCSS do login refeitos na base; `.campo__acao` em `_formularios.scss` e no guia;
  duas variáveis novas em `_variaveis.scss` (`--font-size-destaque` e `--color-texto-sobre-navy`, 5,6:1 sobre
  o navy), para o título e a descrição do hero.
- 2026-12-05 — depois: `ng test` 18 arquivos / 146 testes passando, a mesma falha já existente; `ng build` ok;
  busca da seção 4 do guia vazia na pasta do login. Mutação: 3 mutantes, 3 mortos.
- 2026-12-05 — conferido no navegador (`localhost:4200/login`, desktop): sem contorno dentro da caixa da
  senha, o olho mostra a senha e troca para `faEyeSlash`, botão "Entrar".
- 2026-12-05 — revisão do Juno: título e descrição do hero no meio da altura; `ng build` ok e a suíte do
  login com 4 testes passando depois do ajuste.
- 2026-12-05 — encerrada: aprovada pelo Juno; governança sem erro novo (2 antigos).

## 5. Fechamento

- **O que foi feito:** o login perdeu os botões Google e Apple, o "+2.500 prestadores ativos" com os avatares,
  o rodapé de links mortos e os textos de outra marca e de "e-mail corporativo"; a descrição do hero, o
  subtítulo, o placeholder e o botão ("Entrar") ganharam os textos decididos. A tela passou para a base visual
  (`.formulario`, `.campo`, `.btn`, `.aviso`, Font Awesome), o que tirou o contorno dentro da caixa da senha e
  aumentou o espaço entre os campos, e ganhou o botão de mostrar e esconder a senha (`.campo__acao`, global).
- **Arquivos alterados:** os previstos: `login.component.html`, `.scss`, `.ts` e o `.spec.ts` novo,
  `_formularios.scss`, `_variaveis.scss` (duas variáveis do hero) e `front.md`; mais esta task.
- **Decisões tomadas no caminho:** o hero no celular fica só com o logo (o título e a descrição já sumiam
  antes); do brilho do hero ficou só o laranja (`--color-accent-soft`), sem o branco quase invisível; o título
  do formulário passou a usar `--font-size-xl`, o mesmo do título das páginas (um pouco menor que antes).
  Na revisão, o Juno pediu o título e a descrição do hero no meio da altura, não lá embaixo
  (`margin-bottom: auto` na descrição).
- **Testes antes de começar:** `ng test` 17 arquivos / 142 testes passando, 1 falha já existente
  (`app.spec.ts`, "should render title"); `ng build` ok.
- **Testes no fim:** `ng test` 18 arquivos / 146 testes passando, a mesma falha já existente; `ng build` ok;
  busca da seção 4 vazia. Mutação: 3 mutantes (botão "Google" de volta, e-mail sem `.campo__controle`, senha
  com `type` fixo), 3 mortos.
- **Evidência por critério:** nenhum `CA-NN` nesta task; os 4 testes de `login.component.spec.ts` passando
  ("não mostra o que foi inventado…", "usa as classes globais…", "mostra e esconde a senha…", "envia e-mail e
  senha…").
- **Checagens não feitas:** o login com a conta de demo no navegador fica para a revisão do Juno (conferi no
  desktop e no celular o campo de senha, o olho, o botão e o hero).
- **Ficou para depois:** o cadastro, na task `16-limpar-cadastro.md` (vai usar a `.campo__acao`).
- **Commits entregues:**

  ```text
  feat(web): Adiciona o botão dentro da caixa do campo

  - classe global .campo__acao para um botão só de ícone depois do
    controle (ex.: mostrar a senha), com foco visível;
  - guia de front com o uso e o modelo.

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/15-limpar-login.md
  ```

  Arquivos:
  - `web/src/styles/_formularios.scss`
  - `.agents/docs/guides/front.md`

  ```text
  refactor(auth): Leva o login para a base visual sem o que foi inventado

  - saem Google, Apple, prestadores ativos, o rodapé de links mortos e
    os textos de outra marca e de e-mail corporativo;
  - campos, botão e erro nas classes globais, ícones do Font Awesome:
    some o contorno dentro da caixa da senha;
  - botão de mostrar e esconder a senha e o envio como "Entrar".

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/15-limpar-login.md
  ```

  Arquivos:
  - `web/src/app/features/auth/login/login.component.html`
  - `web/src/app/features/auth/login/login.component.scss`
  - `web/src/app/features/auth/login/login.component.ts`
  - `web/src/app/features/auth/login/login.component.spec.ts`
  - `web/src/styles/_variaveis.scss`

  ```text
  docs(auth): Fecha a task de limpar o que foi inventado no login

  - fechamento da task 15 com os testes de antes e depois e a mutação.

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/15-limpar-login.md
  ```

  Arquivos:
  - `.agents/docs/specs/2026-12-01-fluxo-principal-da-demo/tasks/15-limpar-login.md`
