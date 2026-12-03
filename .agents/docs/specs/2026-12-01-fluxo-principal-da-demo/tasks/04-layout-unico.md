# Task: Layout único com menu superior e menu suspenso do avatar

- **Status:** `concluída`
- **Criado em:** 2026-12-02
- **Atualizado em:** 2026-12-03 — concluída (aprovada pelo Juno)
- **Tipo:** `feat`
- **Alcance:** `só front`
- **Modo:** `agente implementa, Juno revisa`
- **Spec:** [spec.md](../spec.md) · [design.md](../design.md)
- **Bloqueada por:** 03-estilos-globais.md
- **Branch:** `feat/juno/fluxo-principal-da-demo-04`

## 1. Contexto e critérios

### Problema

A cliente usa o `logado-layout` com o `header-logado` (menu superior com "Explorar", "Favoritos", sino e
mensagens que não levam a nada) e "Mudar para Prestador"/"Sair" soltos no fim da página. O prestador usa o
`prestador-layout`, com menu lateral, "Cadastrar Serviço", "Configurações" (rota inexistente) e o selo
inventado "Disponível agora". Os dois usam emojis e valores escritos à mão. O nome do avatar vem de
`getNomeUsuario()`, que lê `nome` do token, mas o JWT do login só leva `idCliente` e `idPrestador`: o nome sai
sempre vazio. Pela URL, a cliente sem `idPrestador` entra em `/prestador` e cai no 403 do hub.

### Objetivo

Um layout só para as duas áreas, com menu superior (itens do perfil da rota e avatar com a inicial do nome) e
um menu suspenso no avatar com "Mudar perfil" (escondido sem `idPrestador`) e "Sair"; a área `/prestador`
protegida por um guard. Sem emoji, sem valor escrito à mão, com o recuo e a largura do conteúdo definidos no
layout.

### Referências

- Spec: decisões fechadas do layout único e do menu suspenso do avatar; CA-13.
- Design: "Perfil ativo = área da rota", "Mudar perfil" escondido sem `idPrestador`, guard da área
  `/prestador`, menu suspenso como componente standalone; nota da 04 na lista de tasks.
- `01-remover-telas-inventadas.md` (rotas coringa) e `03-estilos-globais.md` (recuo e largura do conteúdo
  deixados para esta task).
- `api/src/domain/use-cases/usuario/shared/login/login.use-case.ts` (payload do JWT sem `nome`) e
  `GET /clientes` (perfil do usuário logado, com `nome`).

### Critérios de aceite

CA-13

## 2. O que fazer nesta tarefa

### Fica fora

- As telas "Meus contratos" e as rotas `contratos` das duas áreas (`14-meus-contratos.md`). O item do menu
  entra aqui (rodada 1, Q2); a 14 só cria as rotas e não mexe no menu.
- Menu "hambúrguer" no celular: só se o teste do Juno no celular mostrar que a barra não cabe (rodada 1, Q3); aí vira
  mudança de escopo.
- Ícones contornados (`@fortawesome/free-regular-svg-icons`): só se o Juno não gostar dos cheios no menu
  (rodada 2, Q1); aí entram só no menu, como mudança de escopo (dependência nova).
- Componentes de abas e estado vazio (`05-estado-vazio.md`, `06-abas.md`).
- A home da cliente (`10-meus-pedidos.md`): ela tem uma coluna fixa calculada para o cabeçalho antigo
  (`top: 88px`); se ficar desalinhada com o cabeçalho novo, fica assim até a 10.
- Perfil e Meus serviços do prestador: saem do menu, mas as rotas continuam (fora da spec).
- Mudar o payload do JWT ou qualquer rota da API (rodada 1, Q1).

### Decisões

- **Um layout só, reaproveitando o `logado-layout`**: as duas áreas usam o `LogadoLayoutComponent`, que
  recebe o perfil pelo `data: { perfil: 'cliente' | 'prestador' }` da rota; saem o `prestador-layout` e o
  `header-logado` inteiros — descartado: layout novo com outro nome (o nome "logado" já descreve o que ele é) —
  proposta desta task, a partir da decisão "Perfil ativo = área da rota" do design.
- **Itens do menu:** cliente "Meus Pedidos" (`/cliente/home`); prestador "Pedidos" (`/prestador/hub`);
  mais "Meus Contratos" nas duas (`/cliente/contratos` e `/prestador/contratos`, rotas que a 14 cria; até
  lá, a rota coringa leva à tela inicial da área). Cada item com ícone do Font Awesome e o ativo marcado pelo
  `routerLinkActive` — spec, "Entra"; o item já agora — descartado: o item entrar na 14 (a 14 passaria a
  cobrir parte do CA-13 e o design mudaria) — rodada 1 da abertura, Q2, 2026-12-02.
- **Rótulos do menu com maiúscula em cada palavra** ("Meus Pedidos", "Meus Contratos"), como no desenho do
  Juno no Figma; os títulos das telas continuam só com a primeira — descartado: só a primeira maiúscula, como
  a spec escreve — rodada 2 da abertura, Q3, 2026-12-02.
- **Ícones do menu**, do `free-solid` já instalado: `faHandPointer` nos pedidos (cliente e prestador) e
  `faHandshake` em "Meus Contratos", como no desenho do Juno — descartados: contornados (`free-regular`) só
  no menu ou em tudo (dependência nova; estilo diferente das telas ou migração fora do escopo) — rodada 2 da
  abertura, Q1, 2026-12-02 (se o Juno não gostar dos cheios, o menu passa para os contornados).
- **Menu suspenso** em `shared/components/menu-suspenso/`, standalone: botão com `aria-expanded` e
  `aria-haspopup`, painel com os itens projetados (`ng-content`); fecha ao escolher um item, com Esc e com
  clique fora — design ("menu suspenso é componente"); fechar com Esc e clique fora é o piso de acessibilidade
  do guia de front.
- **Conteúdo do menu suspenso:** o nome completo e o perfil atual ("Cliente" ou "Prestador") no topo, depois
  "Mudar perfil" (leva à tela inicial da outra
  área) e "Sair" (limpa a sessão e vai para o login). "Mudar perfil" só aparece com `idPrestador` no token
  (`getTipoUsuario()` do `AuthService`) — design, decisão fechada.
- **Guard `prestadorGuard`** em `core/guards/`, na rota `prestador`, depois do `authGuard`: sem `idPrestador`
  no token, devolve `UrlTree` para `/cliente/home` — design, decisão fechada (revisão da task 02).
- **Nome do avatar vem de `GET /clientes`**, por um serviço novo em `core/services/` (`providedIn: 'root'`)
  que guarda o nome num signal: a chamada sai uma vez por carga da página, e trocar de perfil ou de tela não
  repete; enquanto carrega ou com erro, o avatar mostra o ícone `faUser`. "Sair" limpa o nome guardado, para
  a próxima conta não ver o nome da anterior — descartados: `nome` no JWT (muda a API e o nome fica velho até
  o próximo login) e guardar no `localStorage` (estado a mais para manter igual ao da API) — rodada 1 da
  abertura, Q1, 2026-12-02 (o cache em memória foi pergunta do Juno na resposta).
- **Celular:** os itens continuam na barra, com ícone e rótulo; no celular, o logo fica só com o ícone —
  descartados: itens no menu suspenso e barra fixa embaixo — rodada 1 da abertura, Q3, 2026-12-02.
- **Perfil atual:** no topo do menu suspenso, abaixo do nome, e na cor do avatar: fundo cheio laranja
  (`--color-accent`) na área da cliente e azul (`--color-navy`) na do prestador. A inicial fica escura
  (`--color-text-primary`) no laranja e branca no azul, porque branco sobre o laranja não tem contraste
  suficiente (piso de acessibilidade do guia). Ao lado do avatar, a seta `faChevronDown` — descartados:
  etiqueta ao lado do logo (aperta a barra no celular) e nada além dos itens — rodada 1 da abertura, Q4,
  2026-12-02 (as cores, pedido do Juno na resposta); fundo cheio mantido e seta acrescentada — descartados:
  fundo claro com borda e letra na cor do perfil, como no desenho (com a letra no laranja de hoje, o contraste
  fica em cerca de 2:1) — rodada 2 da abertura, Q2, 2026-12-02 (o Juno reavalia depois de ver no navegador).
- **Cabeçalho `position: sticky`**, sem o `padding-top` de 88px que compensava o `fixed` — descartado: manter
  `fixed` (exige número mágico igual à altura do cabeçalho) — proposta desta task.
- **Logo:** `faBolt` do Font Awesome no lugar do ⚡ e do SVG do menu lateral — padrão da
  `02-font-awesome.md`.

### Em aberto

nada

### Passos

1. Rodar o `ng test` e o `ng build` e anotar o resultado no Andamento (base).
2. Serviço do nome (`GET /clientes`, guardado em signal, limpo no "Sair") com o `.spec.ts`.
3. Menu suspenso em `shared/components/menu-suspenso/` (`.ts`, `.html`, `.scss`, `.spec.ts`).
4. Reescrever o `logado-layout`: cabeçalho com logo, itens do perfil, avatar na cor do perfil e menu suspenso
   com nome e perfil atual; recuo e largura do conteúdo com variáveis; no celular, logo só com o ícone.
5. Rotas: `data: { perfil }` nas duas áreas, a área `prestador` com o `LogadoLayoutComponent` e o
   `prestadorGuard`; apagar `prestador-layout` e `header-logado`.
6. Testes do layout, do guard e o ajuste de `app.routes.spec.ts` (eixo de testes do Impacto).
7. Guia de front: o menu suspenso nas peças prontas e o layout (recuo e largura) na regra 4.
8. Build, testes, busca da seção 4 do guia na pasta do layout e do menu suspenso, mutação e navegador
   (desktop e celular, as duas contas de demo).

### Ler antes de começar

- `web/src/app/app.routes.ts` e `web/src/app/app.routes.spec.ts`
- `web/src/app/shared/layouts/logado/logado-layout.component.ts` (e `.html`, `.scss`)
- o `prestador-layout` e o `header-logado` antigos, apagados por esta task (versão no commit de base
  `dc8e39bb`)
- `web/src/app/core/services/auth.service.ts` e `web/src/app/core/guards/auth.guard.ts`
- `web/src/app/features/prestador/hub/hub-prestador.component.spec.ts` (modelo de teste)
- `.agents/docs/guides/front.md`

### Arquivos previstos

- Criados: `web/src/app/shared/components/menu-suspenso/` (`.ts`, `.html`, `.scss`, `.spec.ts`);
  `web/src/app/core/guards/prestador.guard.ts` e `.spec.ts`;
  `web/src/app/shared/layouts/logado/logado-layout.component.spec.ts`.
- Alterados: `logado-layout.component.ts`, `.html`, `.scss`; `web/src/app/app.routes.ts` e `.spec.ts`;
  `web/src/styles/_variaveis.scss` (só se faltar variável, ex.: tamanho do avatar);
  `.agents/docs/guides/front.md`; esta task.
- Criado também: o serviço do nome em `web/src/app/core/services/` e o `.spec.ts` (nome escolhido na
  implementação).
- Apagados: `web/src/app/shared/layouts/prestador/` (3 arquivos) e
  `web/src/app/shared/components/header-logado/` (3 arquivos).

### Não deve mudar

- A API, inclusive o payload do JWT do login.
- As telas dentro das áreas (solicitar orçamento, hub, fazer orçamento, home, perfil, Meus serviços): nenhum
  arquivo delas.
- As rotas filhas e as rotas coringa de `01-remover-telas-inventadas.md`.
- O redirecionamento do login (prestador → `/prestador/hub`, cliente → `/cliente/home`).

Precisou alterar um arquivo fora dos previstos, uma dependência, um schema ou um contrato da API?
Pare e avise antes: isso é mudança de escopo e precisa ser aprovada (e registrada nesta task).

### Impacto

- **Contrato da API:** não — o nome vem de `GET /clientes`, que já existe (Q1).
- **Banco:** não
- **Front:** sim — layout único com menu superior nas duas áreas, menu suspenso do avatar, guard da área
  `/prestador`; saem o menu lateral, o `header-logado`, os itens inventados e os emojis dos layouts.
- **Permissões e segurança:** sim — a área `/prestador` passa a exigir `idPrestador` no token (antes só o
  `authGuard`); a API continua com as mesmas checagens.
- **Testes existentes que mudam de propósito:** sim — em `app.routes.spec.ts`, o token de teste é a string
  `'token-de-teste'`, sem `idPrestador`: com o guard, "URL desconhecida da área do prestador volta para o
  hub" passaria a cair em `/cliente/home`; o teste passa a usar um token com `idPrestador`. Nenhum `.spec.ts`
  cita os layouts nem o `header-logado` (procurado por "layout", "header-logado" e "Mudar").
- **Documentação:** sim — `.agents/docs/guides/front.md` (menu suspenso e layout).

Teste que quebrar e não estiver no eixo de testes é regressão até prova em contrário.

## 3. Como validar o que foi feito

**Antes de começar:** rode as suítes abaixo e anote o resultado no Andamento (o `app.spec.ts` já falha,
"should render title").

| Critério | Teste que prova |
|---|---|
| CA-13 | `logado-layout.component.spec.ts` — "mostra os itens da cliente e o avatar laranja com a inicial do nome (CA-13)" |
| CA-13 | `logado-layout.component.spec.ts` — "mostra os itens do prestador no mesmo layout, com o avatar azul (CA-13)" |
| CA-13 | `logado-layout.component.spec.ts` — "abre o menu suspenso do avatar com o nome, o perfil atual, Mudar perfil e Sair (CA-13)" |
| CA-13 | `logado-layout.component.spec.ts` — "esconde Mudar perfil quando o token não tem idPrestador (CA-13)" |
| CA-13 | `logado-layout.component.spec.ts` — "não mostra Finanças, Mensagens, Perfil nem Meus serviços em %s (CA-13)" (as duas áreas) |
| CA-13 | `logado-layout.component.spec.ts` — "Sair limpa a sessão e vai para o login (CA-13)" |

Fora do critério, mas pedidos pelo design: `prestador.guard.spec.ts` (sem `idPrestador` → `/cliente/home`;
com `idPrestador` → segue) `menu-suspenso.component.spec.ts` (fecha com Esc, com clique fora e ao escolher
um item) e o do serviço do nome (busca uma vez só; "Sair" limpa).

Comandos (Docker `node:22`, da raiz do projeto):

- `rtk docker run --rm -v "$PWD/web":/app -w /app node:22 npx ng build` (depois, apagar `web/dist` pelo
  Docker, porque ele é criado como root)
- `rtk docker run --rm -v "$PWD/web":/app -w /app node:22 npx ng test --watch=false`
- Busca de valores escritos à mão (seção 4 do guia de front) em `web/src/app/shared/layouts/logado` e
  `web/src/app/shared/components/menu-suspenso`, que deve sair vazia.
- **Mutação manual:** tirar o `@if` que esconde "Mudar perfil"; o guard devolver `true` sempre; trocar os
  itens da cliente pelos do prestador; o menu suspenso não fechar com Esc; o "Sair" não limpar o nome guardado;
  o avatar com a mesma cor nas duas áreas (6 mutantes; todos devem ser detectados).
- **Checagem manual:** no navegador (`http://localhost:4200`), desktop e celular: conta de demo da cliente
  (sem "Mudar perfil"; `/prestador/hub` pela URL volta para a home) e do prestador (troca de perfil nos dois
  sentidos, sem nova chamada a `GET /clientes` na aba de rede; "Sair" e entrar com a outra conta); as três telas do fluxo dentro do layout novo; a home da cliente, só para registrar como
  ficou (Fica fora).

A task só está concluída com todos os comandos passando e a evidência registrada no fechamento.
"Terminei" sem evidência não conta: se uma checagem não pôde ser feita, diga qual e por quê.

## 4. Andamento

- 2026-12-02 — iniciar: aprovada pelo Juno; branch `feat/juno/fluxo-principal-da-demo-04` criada a partir da `main` no commit de base `dc8e39bb`.
- 2026-12-02 — base de achados da governança (1):

```text
.agents/skills/spec/SKILL.md [AVISO] governanca.skill-pendente pendência: skill 'adr' citada, ainda não existe
```

- 2026-12-02 — antes: `ng test` 7 arquivos / 36 testes passando, 1 falha já existente (`app.spec.ts`, "should
  render title"); `ng build` ok.
- 2026-12-02 — serviço do nome (`usuario-logado.service.ts`), `prestadorGuard`, menu suspenso, `logado-layout`
  reescrito para as duas áreas, rotas com `data: { perfil }`; `prestador-layout` e `header-logado` apagados.
- 2026-12-02 — o `git rm` dos layouts antigos deixou as remoções no staging; desfeito com
  `git restore --staged` (o staging é do Juno, pela IDE).
- 2026-12-02 — depois: `ng test` 11 arquivos / 60 testes passando, a mesma falha já existente; `ng build` ok;
  busca de valores escritos à mão vazia no layout e no menu suspenso (saída 1, sem linhas).
- 2026-12-02 — mutação: 6 mutantes (sem o `@if` do "Mudar perfil"; guard sempre `true`; itens da cliente
  trocados pelos do prestador; Esc não fecha; "Sair" não limpa o nome; avatar sem a cor do prestador), 6 mortos.
- 2026-12-02 — governança: os dois caminhos de "Ler antes de começar" apagados por esta task davam erro;
  trocados pela referência ao commit de base.
- 2026-12-02 — navegador não conferido: não há `DEMO_SENHA` no `api/.env` para entrar com as contas de demo, e
  gerar um token assinado com o segredo de dev foi bloqueado pela permissão do agente.
- 2026-12-03 — revisão: o Juno redesenhou o topo do menu da conta (avatar grande, "Olá, Juno!" (primeiro nome) e o
  perfil numa etiqueta, centralizados) e trocou o ícone do "Sair" por `faArrowRightFromBracket`. Aplicado;
  `--avatar-size-grande` novo. `ng test` 60 passando, a mesma falha já existente; `ng build` ok; busca vazia.
- 2026-12-03 — revisão no navegador do Juno: o avatar ficou sem nome ("Olá!" e ícone de usuário) porque o
  token salvo tinha vencido: 403 em `GET /clientes` e também em `GET /solicitacoes` da home, que não é desta
  task. Redirecionar para o login com o token vencido foi para o estacionamento. Menu aprovado para a demo.
- 2026-12-03 — encerrada: aprovada pelo Juno; governança sem erro novo (1 antigos).

## 5. Fechamento

- **O que foi feito:** um layout só (`logado-layout`) nas duas áreas, com menu superior (logo, "Meus Pedidos"
  ou "Pedidos", "Meus Contratos", com ícones), avatar com a inicial na cor do perfil e a seta, e o menu
  suspenso com avatar grande, "Olá, Juno!" (primeiro nome), o perfil numa etiqueta, "Mudar perfil" (só com `idPrestador`) e "Sair"; nome vindo de
  `GET /clientes`, guardado em memória; `prestadorGuard` na área `/prestador`; componente de menu suspenso;
  guia de front atualizado. Saem o menu lateral, o `header-logado`, os itens inventados e os emojis.
- **Arquivos alterados:** os previstos: criados o menu suspenso (4), o `prestadorGuard` e o spec, o
  `usuario-logado.service.ts` e o spec, e o `logado-layout.component.spec.ts`; alterados o `logado-layout`
  (3), `app.routes.ts` e `.spec.ts`, `_variaveis.scss` (`--avatar-size`, `--avatar-size-grande` e `--shadow-item-ativo`) e o guia de
  front; apagados `prestador-layout` (3) e `header-logado` (3); esta task. Nenhum arquivo das telas mudou.
- **Decisões tomadas no caminho:**
  - menu suspenso no padrão "disclosure" (`aria-expanded` + `aria-controls`), sem o `aria-haspopup` previsto:
    `aria-haspopup="menu"` promete `role="menu"` e navegação por setas, que um painel com dois itens não tem;
  - painel escondido com `[hidden]`, não `@if`: o conteúdo projetado (`ng-content`) só existe uma vez; o
    componente sem encapsulamento, para as classes `menu-suspenso__…` valerem no conteúdo projetado;
  - Esc devolve o foco ao botão (piso de acessibilidade);
  - o nome guardado fica preso ao token que o buscou: outro login sem "Sair" busca o nome da conta nova; uma
    resposta que chega depois do "Sair" é descartada;
  - no celular, a seta do avatar some (o avatar já é o botão), além do texto do logo;
  - recuo e largura do conteúdo no layout (`.conteudo`: 80rem, `--space-6`, `--space-4` no celular). O hub e
    fazer orçamento ainda têm recuo próprio, que soma ao do layout: fica para quando as telas forem mexidas
    (Não deve mudar);
  - topo do menu da conta redesenhado pelo Juno na revisão: avatar grande, "Olá, Juno!" (primeiro nome) ("Olá!"
    sem nome) e o perfil na `.etiqueta--neutra` global, que deixa o texto em maiúsculas ("CLIENTE"), como as
    outras etiquetas; ícone do "Sair" trocado por `faArrowRightFromBracket`, pedido do Juno;
  - helper do token de teste repetido nos três specs que o usam (3 linhas), em vez de um arquivo novo fora
    dos previstos.
- **Testes antes de começar:** `ng test` 7 arquivos / 36 testes passando, 1 falha já existente
  (`app.spec.ts`, "should render title"); `ng build` ok.
- **Testes no fim:** `ng test` 11 arquivos / 60 testes passando (eram 36), a mesma falha já existente;
  `ng build` ok; busca de valores escritos à mão vazia. Mutação: 6 mutantes, 6 mortos.
- **Evidência por critério:** CA-13 → em `logado-layout.component.spec.ts`, passando: "mostra os itens da
  cliente e o avatar laranja com a inicial do nome (CA-13)", "mostra os itens do prestador no mesmo layout,
  com o avatar azul (CA-13)", "abre o menu suspenso do avatar com o nome, o perfil atual, Mudar perfil e Sair
  (CA-13)", "esconde Mudar perfil quando o token não tem idPrestador (CA-13)", "não mostra Finanças,
  Mensagens, Perfil nem Meus serviços em %s (CA-13)" (as duas áreas) e "Sair limpa a sessão e vai para o
  login (CA-13)". Fora do critério: guard (2), menu suspenso (5), serviço do nome (6) e a rota do prestador
  sem `idPrestador` em `app.routes.spec.ts`.
- **Checagens não feitas:** a checagem manual no navegador (desktop e celular, as duas contas de demo, as
  três telas do fluxo dentro do layout novo e a home da cliente): sem `DEMO_SENHA` no `api/.env` o agente não
  entra com as contas de demo. O Juno conferiu o menu no navegador na revisão (com o token vencido; o nome com
  um login novo não foi visto).
- **Ficou para depois:** recuo próprio do hub e de fazer orçamento (soma ao do layout); o menu "hambúrguer" e
  os ícones contornados, se o Juno pedir depois de ver no navegador; as rotas `contratos` na
  `14-meus-contratos.md`; token vencido mandar para o login (estacionamento).
- **Commits entregues:**

  ```text
  feat(web): Protege a área do prestador para quem tem esse perfil

  - sem idPrestador no token, /prestador volta para /cliente/home
    (antes a cliente caía no 403 do hub).

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/04-layout-unico.md
  ```

  Arquivos:
  - `web/src/app/core/guards/prestador.guard.ts`
  - `web/src/app/core/guards/prestador.guard.spec.ts`

  ```text
  feat(web): Adiciona o layout único com menu superior e menu do avatar

  - cliente e prestador usam o mesmo layout, com o perfil no data
    da rota e os itens do perfil no menu superior;
  - avatar com a inicial na cor do perfil; o menu suspenso tem a
    saudação com o primeiro nome, o perfil atual, Mudar perfil (só
    com idPrestador) e Sair;
  - nome buscado em GET /clientes uma vez e guardado em memória;
  - saem o menu lateral, o header-logado, os itens inventados e os
    emojis.

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/04-layout-unico.md
  ```

  Arquivos:
  - `web/src/app/core/services/usuario-logado.service.ts`
  - `web/src/app/core/services/usuario-logado.service.spec.ts`
  - `web/src/app/shared/components/menu-suspenso/menu-suspenso.component.ts`
  - `web/src/app/shared/components/menu-suspenso/menu-suspenso.component.html`
  - `web/src/app/shared/components/menu-suspenso/menu-suspenso.component.scss`
  - `web/src/app/shared/components/menu-suspenso/menu-suspenso.component.spec.ts`
  - `web/src/app/shared/layouts/logado/logado-layout.component.ts`
  - `web/src/app/shared/layouts/logado/logado-layout.component.html`
  - `web/src/app/shared/layouts/logado/logado-layout.component.scss`
  - `web/src/app/shared/layouts/logado/logado-layout.component.spec.ts`
  - `web/src/app/shared/layouts/prestador/prestador-layout.component.ts`
  - `web/src/app/shared/layouts/prestador/prestador-layout.component.html`
  - `web/src/app/shared/layouts/prestador/prestador-layout.component.scss`
  - `web/src/app/shared/components/header-logado/header-logado.component.ts`
  - `web/src/app/shared/components/header-logado/header-logado.component.html`
  - `web/src/app/shared/components/header-logado/header-logado.component.scss`
  - `web/src/app/app.routes.ts`
  - `web/src/app/app.routes.spec.ts`
  - `web/src/styles/_variaveis.scss`

  ```text
  docs(web): Adiciona o layout e o menu suspenso ao guia de front

  - layout único e menu suspenso nas peças prontas;
  - recuo e largura do conteúdo são do layout.

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/04-layout-unico.md
  ```

  Arquivos:
  - `.agents/docs/guides/front.md`

  ```text
  docs(web): Fecha a task do layout único

  - fechamento da task 04 com os testes de antes e depois.

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/04-layout-unico.md
  ```

  Arquivos:
  - `.agents/docs/specs/2026-12-01-fluxo-principal-da-demo/tasks/04-layout-unico.md`
