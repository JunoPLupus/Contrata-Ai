# Task: Componente de abas

- **Status:** `aberta`
- **Criado em:** 2026-12-03
- **Atualizado em:** 2026-12-03 — criação
- **Tipo:** `feat`
- **Alcance:** `só front`
- **Modo:** `agente implementa, Juno revisa`
- **Spec:** [spec.md](../spec.md) · [design.md](../design.md)
- **Bloqueada por:** 03-estilos-globais.md
- **Branch:** `feat/juno/fluxo-principal-da-demo-06`

## 1. Contexto e critérios

### Problema

"Meus pedidos" (Abertos e Encerrados) e "Meus contratos" (Ativos e Encerrados) vão separar as listas em abas
com ícone, rótulo e traço sob a aba ativa, mas não existe componente de abas. As únicas abas de hoje são as
inventadas da home da cliente ("Em aberto / Em andamento / Concluídos"): HTML solto, com `role="tab"` e sem
navegação por teclado. Nenhuma tela atual precisa das abas da spec, então não há onde ver o componente antes
da `10-meus-pedidos.md`.

### Objetivo

Um componente standalone `<app-abas>` (barra de abas com ícone e rótulo, traço sob a ativa e um painel com o
conteúdo que a tela colocar), acessível pelo teclado no padrão ARIA de abas, com a aba ativa guardada pela
tela. Uma página de vitrine, só em desenvolvimento e sem login, mostra o componente para o Juno aprovar o
visual antes de a 10 usá-lo.

### Referências

- Spec: "Meus contratos" e "Meus pedidos" em abas com ícone, rótulo e traço sob a aba ativa; referência
  visual enviada pelo Juno em 2026-12-01.
- Design: "abas, menu suspenso e estado vazio são componentes standalone"; linha da 06 na lista de tasks.
- `04-layout-unico.md` e `05-estado-vazio.md` (modelo de componente standalone com `ng-content` e de teste
  com uma tela de teste).
- `web/src/app/features/cliente/home/home.component.html` (abas inventadas, sem teclado; saem na 10).

### Critérios de aceite

Nenhum: o design diz que a 06 não cobre critério. Os critérios das listas em abas são provados pelas tasks
que usam o componente: `10-meus-pedidos.md` e `14-meus-contratos.md`.

## 2. O que fazer nesta tarefa

### Fica fora

- Usar as abas em tela do fluxo: "Meus pedidos" é a `10-meus-pedidos.md`, "Meus contratos" é a
  `14-meus-contratos.md`.
- As abas inventadas da home da cliente (`.status-tabs`): saem quando a home for reescrita, na 10.
- O redesenho do hub do prestador com abas: task própria, depois desta (estacionamento).
- Contador na aba ("Abertos 3"): se fizer falta depois de ver na 10, entra como entrada opcional, em
  mudança de escopo (rodada 1, Q5).
- Guardar a aba na URL (`?aba=encerrados`): se a 10 ou a 14 quiserem, fazem na tela, sem mexer no
  componente (rodada 1, Q3).
- Apagar a vitrine: fica para quando ela não servir mais (estacionamento).

### Decisões

- **Vitrine só em desenvolvimento para ver o componente:** rota `/vitrine` fora das áreas logadas (sem
  login e sem menu), liberada por `canMatch: [() => isDevMode()]`; no build de produção ela não casa e a URL
  cai no `**` (login). Mostra as abas com conteúdo de exemplo (Abertos e Encerrados). Precisa ser apagada
  quando não for mais útil (pedido do Juno; anotado no estacionamento) — descartadas: só o componente com
  teste (aprovar sem ver), trazer o redesenho do hub (decisão de produto das abas do hub em aberto), trocar
  as abas inventadas da home (tela que a 10 apaga) e juntar com a 10 (task grande) — rodada 1 da abertura,
  Q1, 2026-12-03.
- **Teclado e leitor de tela no padrão ARIA de abas:** `role="tablist"` (com `aria-label`), `role="tab"` com
  `aria-selected` e `aria-controls`, `role="tabpanel"` com `aria-labelledby`; só a aba ativa entra no Tab
  (`tabindex` 0, as outras -1); ←/→ trocam para a aba anterior/seguinte, dando a volta nas pontas, e
  Home/End vão à primeira/última, já ativando a aba e levando o foco a ela — descartado: botões com
  `aria-pressed`, só com Tab (o leitor não anuncia "aba 1 de 2") — rodada 1, Q2, 2026-12-03.
- **A tela guarda a aba ativa:** `ativa = model.required<string>()`, usada com `[(ativa)]="aba"`; a tela
  filtra a lista com um `computed` — descartado: o componente guardar e só avisar (a tela não abriria numa
  aba escolhida, ex.: ao voltar do contrato) — rodada 1, Q3, 2026-12-03.
- **Barra e um painel só:** o componente desenha a barra e um `role="tabpanel"` ligado à aba ativa, com o
  conteúdo projetado (`ng-content`) que a tela troca conforme a aba — descartados: só a barra (cada tela
  repetiria os `id`s do ARIA) e um painel por aba com `<ng-template>` (complexidade que filtros da mesma
  lista não pedem) — rodada 1, Q4, 2026-12-03.
- **Sem contador** — rodada 1, Q5, 2026-12-03 (ver "Fica fora").
- **Entradas:** `abas` (obrigatória, lista de `{ id, rotulo, icone }`, com ícone do Font Awesome, porque a
  spec pede ícone em toda aba), `ativa` (o `model` acima) e `rotulo` (obrigatório, nome acessível da
  `tablist`, ex.: "Situação dos pedidos") — proposta desta task, no padrão do `rotulo` do `menu-suspenso`.
- **Visual:** abas lado a lado sobre uma linha de borda (`--color-border`); a ativa com o texto escuro
  (`--color-text-primary`) e o traço embaixo em laranja (`--color-accent`, `--border-width-destaque`); as
  outras em `--color-text-secondary`, com o fundo de hover neutro; foco pelo `--focus-outline`. No celular,
  as abas dividem a largura igualmente. Só variáveis; faltando alguma, entra em `_variaveis.scss` — proposta
  desta task (o Juno aprova ou ajusta vendo a vitrine).
- **Lugar:** `web/src/app/shared/components/abas/` (como o `menu-suspenso` e o `estado-vazio`), com
  encapsulamento normal (o conteúdo projetado no painel não usa classes do componente); vitrine em
  `web/src/app/features/vitrine/` — padrão da `04-layout-unico.md`.

### Em aberto

nada

### Passos

1. Rodar o `ng test` e o `ng build` e anotar no Andamento (base).
2. Componente `abas` (`.ts`, `.html`, `.scss`, `.spec.ts`): barra, painel, clique, teclado e ARIA.
3. Vitrine (`.ts`, `.html`, `.scss`) com as abas e conteúdo de exemplo; rota `/vitrine` com o `canMatch` de
   desenvolvimento e o teste da rota em `app.routes.spec.ts`.
4. Guia de front: as abas nas peças prontas e a vitrine (para que serve, que é só de desenvolvimento).
5. Build, testes, busca da seção 4 do guia (componente e vitrine), mutação e a vitrine no navegador
   (desktop e celular).

### Ler antes de começar

- `web/src/app/shared/components/menu-suspenso/menu-suspenso.component.ts` (e `.html`, `.scss`, `.spec.ts`:
  modelo de `rotulo`, ARIA e teclado)
- `web/src/app/shared/components/estado-vazio/estado-vazio.component.ts` e `.spec.ts` (tela de teste com
  `ng-content`)
- `web/src/app/app.routes.ts` e `web/src/app/app.routes.spec.ts`
- `web/src/styles/_variaveis.scss`
- `.agents/docs/guides/front.md`

### Arquivos previstos

- Criados: `web/src/app/shared/components/abas/` (`abas.component.ts`, `.html`, `.scss`, `.spec.ts`);
  `web/src/app/features/vitrine/` (`vitrine.component.ts`, `.html`, `.scss`).
- Alterados: `web/src/app/app.routes.ts`, `web/src/app/app.routes.spec.ts`, `.agents/docs/guides/front.md`,
  `web/src/styles/_variaveis.scss` (só se faltar variável); esta task.

### Não deve mudar

- As rotas das áreas `/cliente` e `/prestador`, os guards e o `LogadoLayoutComponent`.
- A home da cliente (inclusive as `.status-tabs`), o hub e as outras telas.
- A API.

Precisou alterar um arquivo fora dos previstos, uma dependência, um schema ou um contrato da API?
Pare e avise antes: isso é mudança de escopo e precisa ser aprovada (e registrada nesta task).

### Impacto

- **Contrato da API:** não
- **Banco:** não
- **Front:** sim — componente novo de abas e a página `/vitrine`, só em desenvolvimento.
- **Permissões e segurança:** não — a vitrine não chama a API nem mostra dado real, e não existe no build de
  produção.
- **Testes existentes que mudam de propósito:** não — o `app.routes.spec.ts` só ganha um teste; os de hoje
  (URL desconhecida, guard do prestador) continuam iguais. Procurado por "status-tab", "role=\"tab" e
  "vitrine" em `web/src`: só a home tem abas, e ela não muda.
- **Documentação:** sim — `.agents/docs/guides/front.md` (abas nas peças prontas e a vitrine).

Teste que quebrar e não estiver no eixo de testes é regressão até prova em contrário.

## 3. Como validar o que foi feito

**Antes de começar:** rode as suítes abaixo e anote o resultado no Andamento (o `app.spec.ts` já falha,
"should render title").

| Critério | Teste que prova |
|---|---|
| nenhum | `abas.component.spec.ts` (abas com ícone e rótulo, ARIA, clique, setas com volta nas pontas, Home/End, painel com o conteúdo) e "a vitrine abre sem login em desenvolvimento" em `app.routes.spec.ts` |

Comandos (Docker `node:22`, da raiz do projeto):

- `rtk docker run --rm -v "$PWD/web":/app -w /app node:22 npx ng build` (depois, apagar `web/dist` pelo
  Docker, porque ele é criado como root)
- `rtk docker run --rm -v "$PWD/web":/app -w /app node:22 npx ng test --watch=false`
- Busca de valores escritos à mão (seção 4 do guia de front) em `web/src/app/shared/components/abas` e
  `web/src/app/features/vitrine`, que deve sair vazia.
- **Mutação manual:** o clique não atualizar a `ativa`; a seta → parar na última aba (sem dar a volta);
  todas as abas com `tabindex` 0; `aria-selected` sempre `true`; o painel sem `aria-labelledby` da aba
  ativa (5 mutantes; todos devem ser detectados).
- **Checagem manual:** `http://localhost:4200/vitrine` (container `contrataai-web-dev`) no desktop e no
  celular: clique, Tab, setas, Home/End e o foco visível. Como não precisa de login, o agente confere no
  navegador; o Juno aprova o visual na revisão. O bloqueio em produção (`isDevMode()` falso) é conferido
  pela leitura do código, não por teste.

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
