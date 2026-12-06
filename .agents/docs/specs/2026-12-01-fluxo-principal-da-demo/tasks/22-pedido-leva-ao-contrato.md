# Task: Tela do pedido leva ao contrato

- **Status:** `concluída`
- **Criado em:** 2026-12-05
- **Atualizado em:** 2026-12-05 — concluída (aprovada pelo Juno)
- **Tipo:** `feat`
- **Alcance:** `só front`
- **Modo:** `agente implementa, Juno revisa`
- **Spec:** [spec.md](../spec.md) · [design.md](../design.md)
- **Bloqueada por:** 12-aceite.md, 13-detalhe-contrato.md, 25-id-contrato-aceite.md
- **Branch:** `feat/juno/fluxo-principal-da-demo-22`

## 1. Contexto e critérios

### Problema

Depois do aceite, a tela do pedido só recarrega: a cliente vê o pedido "Orçamento aceito", mas não chega ao
contrato nem ao WhatsApp do prestador, que é o fim do fluxo da demo. No pedido com orçamento aceito, o card do
aceito não leva a lugar nenhum além da janela de detalhes. A API já devolve o id do contrato nos dois pontos
(`25-id-contrato-aceite.md`), mas o front não o usa.

### Objetivo

- Aceite confirmado: a cliente vai para `/cliente/contratos/{idContrato}`, o detalhe do contrato criado.
- Pedido com orçamento aceito: o card do aceito e a janela de detalhes dele mostram o link "Ver contrato", que
  leva a `/cliente/contratos/{idContrato}`.
- Sem `GET /contratos`: o id vem da resposta do aceite e do orçamento aceito da lista.

### Referências

- Spec: CA-06 (aceite leva ao contrato) e CA-08 (pedido aceito leva ao contrato).
- Design: decisão "O front acha o contrato pelo `idContrato` que a API devolve" e nota **22** da lista.
- `25-id-contrato-aceite.md` (o campo na API), `12-aceite.md` (o aceite e o aviso de pagamento),
  `13-detalhe-contrato.md` (a tela de destino) e `11-tela-do-pedido.md` (a tela e a janela de detalhes).
- Desenho do Juno de 2026-12-05 (pedido aceito): o botão "Ver contrato" no card do aceito, com o ícone de aperto
  de mãos.

### Critérios de aceite

CA-06, CA-08 (a parte da tela; a da API foi entregue na `25-id-contrato-aceite.md`).

## 2. O que fazer nesta tarefa

### Fica fora

- O WhatsApp do prestador no detalhe do contrato (o "E" do CA-06): já entregue e provado na
  `13-detalhe-contrato.md`; aqui só se prova a chegada ao contrato.
- Mudanças na API (a `25-id-contrato-aceite.md` entregou o campo) e na tela do contrato.
- Cancelar o pedido (`21-cancelar-pedido.md`) e a janela do WhatsApp (`24-janela-whatsapp.md`).
- O "Voltar" do detalhe do contrato levar de volta ao pedido.

### Decisões

- **O id do contrato vem da API** (resposta do aceite e orçamento aceito da lista), sem `GET /contratos` —
  descartado: procurar o contrato no resumo de todos — abertura da 22, Q4, 2026-12-05 (design).
- **"Ver contrato" no card do aceito e na janela de detalhes dele** — descartado: só no card, como no desenho
  (a janela do aceito ficaria sem saída, e o "Aceitar orçamento" já está nos dois lugares) — abertura da 22,
  Q1, 2026-12-05.
- **É um link** (`<a [routerLink]>` com `btn btn--primario`, como o "Fazer novo pedido" da home), com o ícone
  `faHandshake` do "Meus Contratos" do menu — descartado: botão com `router.navigate` (a spec fala em link, e
  o link abre em outra aba) — padrão vigente, abertura da 22, 2026-12-05.
- **No card, o link fica por cima do botão que cobre o card**, no mesmo lugar do "Aceitar orçamento": a classe
  `orcamento__aceitar` passa a `orcamento__acao` (usada pelos dois) e o `orcamento--com-acao` vale também para
  o aceito com contrato — descartado: classes novas com os mesmos estilos (código duplicado) — padrão vigente,
  abertura da 22, 2026-12-05.
- **Sem `idContrato`:** o aceite que der certo sem o campo recarrega a tela, como hoje; o aceito da lista sem o
  campo (contrato não achado) fica sem o link — riscos do design ("campos opcionais"), abertura da 22,
  2026-12-05.
- **O CA-07 não muda:** o aceite recusado continua na tela do pedido, com a mensagem da API e a recarga.

### Em aberto

nada

### Passos

1. Rodar `ng build` e `ng test` e anotar no Andamento (base).
2. `orcamento.model.ts`: `idContrato?` no `Orcamento`, com o comentário de onde vem.
3. `PedidoComponent`: depois do aceite, ir ao contrato pelo `idContrato` da resposta (sem ele, recarregar);
   um método que diz se o orçamento leva ao contrato (aceito com `idContrato`).
4. Template: o link "Ver contrato" no card (com o `orcamento--com-acao`) e no rodapé da janela; SCSS com a
   classe `orcamento__acao` no lugar da `orcamento__aceitar`.
5. Testes: CA-06, CA-08 (card e janela) e os casos sem o campo; ajustar o teste do aceite da 12 (eixo de
   testes abaixo).
6. `ng build`, `ng test`, busca de valores à mão, mutação manual e a checagem pronta para o Juno.

### Ler antes de começar

- `web/src/app/features/cliente/pedido/pedido.component.ts`, `.html`, `.scss` e `.spec.ts`
- `web/src/app/core/models/orcamento.model.ts` e `web/src/app/core/services/orcamentos.service.ts`
- `web/src/app/features/cliente/home/home.component.html` (o `<a class="btn …" routerLink>`)
- `web/src/app/shared/layouts/logado/logado-layout.component.ts` (o ícone `faHandshake`)
- `web/src/app/app.routes.ts` (a rota `/cliente/contratos/:id`)
- `.agents/docs/guides/testing.md` (seção 4, front)

### Arquivos previstos

- Alterados:
  - `web/src/app/core/models/orcamento.model.ts`
  - `web/src/app/features/cliente/pedido/pedido.component.ts`
  - `web/src/app/features/cliente/pedido/pedido.component.html`
  - `web/src/app/features/cliente/pedido/pedido.component.scss`
  - `web/src/app/features/cliente/pedido/pedido.component.spec.ts`
  - esta task

### Não deve mudar

- A API (`api/`) e a resposta das rotas.
- O `OrcamentosService` (o `aceitar` já devolve `Observable<Orcamento>`, que passa a ter o campo pelo model).
- A tela do contrato (`features/contrato/detalhe/`) e as rotas do `app.routes.ts`.
- O aceite recusado (CA-07): continua na tela do pedido, com a mensagem e a recarga.
- O aceite só nos disponíveis do pedido aberto, a faixa e a janela de detalhes abrindo pelo card (11 e 12).

Precisou alterar um arquivo fora dos previstos, uma dependência, um schema ou um contrato da API?
Pare e avise antes: isso é mudança de escopo e precisa ser aprovada (e registrada nesta task).

### Impacto

- **Contrato da API:** não — usa o `idContrato` que a `25-id-contrato-aceite.md` acrescentou.
- **Banco:** não
- **Front:** sim — a tela do pedido vai ao contrato depois do aceite e mostra "Ver contrato" no aceito.
- **Permissões e segurança:** não — o detalhe do contrato já confere quem é parte (403 leva a "Meus
  contratos").
- **Testes existentes que mudam de propósito:** sim — em `pedido.component.spec.ts`, "deve aceitar o orçamento
  com a ciência marcada e recarregar o pedido (CA-05)" prova a recarga depois do aceite, que a 22 troca pela ida
  ao contrato: ele passa a provar o pedido do aceite com a ciência (o "recarregar" sai do nome), e a recarga vai
  para o teste novo do aceite sem `idContrato`. Procurado por `aceitar`, `recarregar` e `orcamento__aceitar`
  na suíte: os outros testes do aceite (CA-05 da janela, CA-07, mensagem padrão, "Cancelar") não mudam, e
  nenhum teste usa a classe `orcamento__aceitar` (a suíte acha os botões pelo texto).
- **Documentação:** não

Teste que quebrar e não estiver no eixo de testes é regressão até prova em contrário.

## 3. Como validar o que foi feito

**Antes de começar:** rode as suítes abaixo e anote o resultado no Andamento (o `app.spec.ts` já falha,
"should render title").

| Critério | Teste que prova |
|---|---|
| CA-06 | `pedido.component.spec.ts` — "deve levar ao detalhe do contrato criado depois do aceite (CA-06)" |
| CA-08 | `pedido.component.spec.ts` — "deve mostrar no card do aceito o link Ver contrato, que leva ao contrato do pedido (CA-08)" |
| CA-08 | `pedido.component.spec.ts` — "deve mostrar o link Ver contrato na janela de detalhes do aceito (CA-08)" |

Os três falham no código de hoje (a tela recarrega e não tem o link). Também, sem critério próprio: o aceite
sem `idContrato` recarrega a tela; o aceito sem `idContrato` fica sem o link; o pendente e o encerrado nunca
mostram o link. Valores esperados escritos à mão (ex.: `/cliente/contratos/c-77`).

Comandos (Docker `node:22`, da raiz do projeto, com `--memory=1500m`, um container por vez):

- `rtk docker run --rm --memory=1500m -v "$PWD/web":/app -w /app node:22 npx ng build` (depois, apagar
  `web/dist` pelo Docker, porque ele é criado como root)
- `rtk docker run --rm --memory=1500m -v "$PWD/web":/app -w /app node:22 npx ng test --watch=false`
- Busca de valores escritos à mão (seção 4 do guia de front) em `web/src/app/features/cliente/pedido`, que deve
  sair vazia; e busca por `orcamento__aceitar`, que também deve sair vazia (sem classe órfã).
- **Mutação manual:** o sucesso do aceite recarregando em vez de ir ao contrato; a ida ao contrato pelo id do
  orçamento; o aceite sem `idContrato` indo a `/cliente/contratos/undefined`; o link em todo orçamento (não só
  no aceito); o link com o id do orçamento no lugar do contrato; a janela sem o link (6 mutantes; todos devem
  ser detectados).
- **Checagem manual** (do Juno, em `localhost:4200`, com a conta de demo da cliente, desktop e celular,
  comparada com o desenho): aceitar o orçamento pendente do pedido aberto do seed e cair no detalhe do contrato,
  com o WhatsApp do prestador; voltar a "Meus pedidos", abrir o mesmo pedido e usar o "Ver contrato" do card e
  o da janela; no fim, rodar o seed de novo (`docker exec -e DEMO_SENHA=… contrataai-api-dev npm run
  seed:demo`).

A task só está concluída com todos os comandos passando e a evidência registrada no fechamento.
"Terminei" sem evidência não conta: se uma checagem não pôde ser feita, diga qual e por quê.

## 4. Andamento

- 2026-12-05 — iniciar: aprovada pelo Juno; branch `feat/juno/fluxo-principal-da-demo-22` criada a partir da `main` no commit de base `968242f7`.
- 2026-12-05 — base de achados da governança (2):

```text
.agents/docs/specs/2026-12-01-fluxo-principal-da-demo/spec.md [AVISO] md.criterio-lacuna critério: sequência com lacuna (CA-10); ok se foi removido numa atualização
.agents/skills/spec/SKILL.md [AVISO] governanca.skill-pendente pendência: skill 'adr' citada, ainda não existe
```

- 2026-12-05 — base (passo 1), antes de editar o front: `ng build` ok; `ng test` 17 arquivos / 137 testes, 136
  passando e 1 falha que já existia (`app.spec.ts`, "should render title").
- 2026-12-05 — implementação (passos 2 a 5) e validação (passo 6): `ng build`, `ng test`, as duas buscas e 6
  mutantes.
- 2026-12-05 — encerrada: aprovada pelo Juno; governança sem erro novo (2 antigos).

## 5. Fechamento

- **O que foi feito:** depois do aceite confirmado, a tela do pedido leva a cliente a
  `/cliente/contratos/{idContrato}`, com o id da resposta do aceite; sem o campo, recarrega como antes. No pedido
  com orçamento aceito, o card do aceito e a janela de detalhes dele mostram o link "Ver contrato" (ícone
  `faHandshake`), que leva ao contrato pelo `idContrato` da lista; o aceito sem o campo fica sem o link. O
  `Orcamento` do front ganhou o `idContrato?`.
- **Arquivos alterados:** os 6 previstos e nenhum outro: `orcamento.model.ts`, `pedido.component.ts`,
  `.html`, `.scss` e `.spec.ts`, e esta task.
- **Decisões tomadas no caminho:**
  - dois métodos no componente: `levaAoContrato(orc)` (aceito com `idContrato`) e `temAcao(orc)` (aceite ou
    contrato), que liga o `orcamento--com-acao` do card;
  - antes de ir ao contrato, o aviso de pagamento fecha (`orcamentoEmAceite` vazio), para a janela não ficar
    aberta durante a troca de tela;
  - o teste antigo do aceite virou dois: "deve aceitar o orçamento com a ciência marcada (CA-05)" (o pedido
    do aceite e o botão travado enquanto a API responde) e "recarrega o pedido quando o aceite volta sem o
    idContrato" (o resto do teste antigo, mais a conferência de que não houve navegação).
- **Testes antes de começar:** `ng build` ok; `ng test` 17 arquivos / 137 testes, 136 passando e 1 falha que
  já existia (`app.spec.ts`, "should render title").
- **Testes no fim:** `ng build` ok; `ng test` 17 arquivos / 143 testes, 142 passando (+6) e a mesma falha do
  `app.spec.ts`. Busca de valores escritos à mão em `features/cliente/pedido` e busca por
  `orcamento__aceitar` em `web/src`: as duas vazias. Mutação manual: 6 mutantes, 6 detectados:
  1. sucesso do aceite recarregando em vez de ir ao contrato → "deve levar ao detalhe do contrato criado
     depois do aceite (CA-06)" falha (mais 11 testes, em cascata, pelas recargas sem resposta no
     `http.verify()`);
  2. ida ao contrato pelo id do orçamento → CA-06 falha;
  3. aceite sem `idContrato` indo a `/cliente/contratos/undefined` → "recarrega o pedido quando o aceite volta
     sem o idContrato" falha;
  4. link em todo orçamento com `idContrato` (não só no aceito) → "não mostra Ver contrato nos orçamentos
     disponíveis do pedido aberto" falha;
  5. link com o id do orçamento no lugar do contrato → os dois testes do CA-08 falham;
  6. janela sem o link → "deve mostrar o link Ver contrato na janela de detalhes do aceito (CA-08)" falha.
- **Evidência por critério:**
  - CA-06 → "deve levar ao detalhe do contrato criado depois do aceite (CA-06)" passando (e falhando nos
    mutantes 1 e 2);
  - CA-08 → "deve mostrar no card do aceito o link Ver contrato, que leva ao contrato do pedido (CA-08)" e
    "deve mostrar o link Ver contrato na janela de detalhes do aceito (CA-08)" passando (e falhando nos
    mutantes 5 e 6).
- **Checagens não feitas:** a checagem manual no navegador (desktop e celular, com a conta de demo) é do
  Juno, na revisão (seção 3); o agente não tem as contas de demo.
- **Ficou para depois:** nada novo; cancelar o pedido (`21-cancelar-pedido.md`) e a janela do WhatsApp
  (`24-janela-whatsapp.md`) seguem na lista da spec.
- **Commits entregues:**

  ```text
  feat(contrato): Leva da tela do pedido ao contrato

  - depois do aceite, a cliente vai ao detalhe do contrato criado,
    pelo idContrato da resposta; sem ele, a tela recarrega;
  - o orçamento aceito do pedido mostra o link Ver contrato no card e
    na janela de detalhes;
  - a classe orcamento__aceitar vira orcamento__acao, usada pelos dois
    botões que ficam por cima do card.

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/22-pedido-leva-ao-contrato.md
  ```

  Arquivos:
  - `web/src/app/core/models/orcamento.model.ts`
  - `web/src/app/features/cliente/pedido/pedido.component.ts`
  - `web/src/app/features/cliente/pedido/pedido.component.html`
  - `web/src/app/features/cliente/pedido/pedido.component.scss`
  - `web/src/app/features/cliente/pedido/pedido.component.spec.ts`

  ```text
  docs(contrato): Fecha a task da tela do pedido levar ao contrato

  - fechamento da task 22 com os testes de antes e depois e a mutação
    manual (6 mutantes, 6 detectados).

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/22-pedido-leva-ao-contrato.md
  ```

  Arquivos:
  - `.agents/docs/specs/2026-12-01-fluxo-principal-da-demo/tasks/22-pedido-leva-ao-contrato.md`
