# Task: API: orçamentos encerrados na lista do pedido

- **Status:** `concluída`
- **Criado em:** 2026-12-04
- **Atualizado em:** 2026-12-04 — concluída (aprovada pelo Juno)
- **Tipo:** `feat`
- **Alcance:** `só API`
- **Modo:** `agente implementa, Juno revisa`
- **Spec:** [spec.md](../spec.md) · [design.md](../design.md)
- **Bloqueada por:** nenhuma
- **Branch:** `feat/juno/fluxo-principal-da-demo-20`

## 1. Contexto e critérios

### Problema

`GET /solicitacoes/:id/orcamentos` devolve só os orçamentos `pendente` e `aceito`. Quando a cliente aceita
um orçamento, os outros pendentes viram `encerrado` (`AceitarOrcamentoUseCase`, linha 71); quando ela
cancela o pedido, todos os pendentes viram `encerrado` (`AtualizarSolicitacaoUseCase`, linha 69). Assim, no
pedido aceito a tela do pedido (`11-tela-do-pedido.md`) só mostraria o aceito, e no pedido cancelado não
mostraria nenhum, embora a cliente os tenha recebido (CA-18).

### Objetivo

`GET /solicitacoes/:id/orcamentos` passa a devolver também os orçamentos `encerrado`, cada um com
`nomePrestador` como os outros. Os `cancelado` (retirados pelo próprio prestador) continuam fora. Acesso,
campos e erros da rota não mudam.

### Referências

- Spec: CA-18 e a decisão "A lista de orçamentos de um pedido traz também os orçamentos `encerrado`"
  (abertura da task 11, Q1, 2026-12-04).
- Design: decisão "Orçamentos encerrados na lista do pedido"; linhas de `BuscarOrcamentosDaSolicitacaoUseCase`
  e de `GET /solicitacoes/:id/orcamentos` nas tabelas.
- `07-nome-prestador-orcamentos.md` (mesmo use-case; formato da validação) e
  `19-quantidade-orcamentos-pedidos.md` (task de API parecida).
- `11-tela-do-pedido.md`: espera da API os itens `encerrado`; a ordem (aceito no topo, depois por
  `dataCriacao`) e o destaque ficam no front.

### Critérios de aceite

CA-18 (só a parte da API: devolver os orçamentos recebidos no pedido aceito ou cancelado; mostrar, destacar
o aceito e não oferecer aceite é da `11-tela-do-pedido.md`).

## 2. O que fazer nesta tarefa

### Fica fora

- A tela do pedido e a ordem da lista: `11-tela-do-pedido.md`.
- Os orçamentos `cancelado` pelo prestador: continuam fora (spec).
- Outras rotas de orçamento (`GET /orcamentos`, `GET /orcamentos/:id`, aceite, atualização).
- Seed de demo: hoje ele não tem orçamento `encerrado` (um prestador só, um orçamento por pedido); mudar isso
  não está no design.
- Filtrar pelo status do pedido: o filtro continua só pelo status do orçamento.

### Decisões

- **Só o filtro muda:** `visiveis` passa a aceitar `StatusOrcamento.ENCERRADO`, além de `PENDENTE` e
  `ACEITO`; a busca do nome (07) já roda para todo orçamento devolvido, então os encerrados vêm com
  `nomePrestador` sem código novo — design, abertura da task 11, Q5, 2026-12-04.
- **Pedido aberto não muda:** um orçamento só vira `encerrado` no aceite ou no cancelamento do pedido, e o
  pedido não volta a `aberta` (`transicoesPermitidas` do `AtualizarSolicitacaoUseCase`); o orçamento
  `encerrado` não muda de status (`AtualizarOrcamentoUseCase`). Logo, no pedido aberto a resposta segue igual
  — leitura do código, 2026-12-04. Sem teste novo para o pedido aberto: o filtro não lê o status do pedido, e
  os testes da 07 já cobrem pendente e aceito — descartado: teste "o pedido aberto continua igual" (já passa
  hoje, não prova nada novo) — rodada da abertura, Q2, 2026-12-04.
- **Um teste por cenário do CA-18:** pedido `encerrada` (aceito + encerrados) e pedido `cancelada` (só
  encerrados), cada um com a solicitação no status real e um `cancelado` na lista que não pode aparecer; os
  dois testes de hoje só ajustam o que esperam — descartadas: os testes de hoje virarem os do CA-18
  (solicitação `aberta` com status que não existem nela); um teste só (um cenário sem prova própria) —
  rodada da abertura, Q1, 2026-12-04.
- **Checagem manual pelo Swagger, cancelando o pedido aberto do seed:** o orçamento pendente dele vira
  `encerrado`; depois, `npm run seed:demo` recria os dados — descartada: sem checagem manual (não provaria a
  rota de ponta a ponta) — rodada da abertura, Q3, 2026-12-04.
- **Textos de "pendente ou aceito":** o JSDoc do use-case (descrição e `@returns`), a descrição da rota no
  Swagger (`solicitacao.routes.ts`) e a linha da rota no `api/docs/Rotas.md` passam a dizer pendentes,
  aceitos e encerrados, e que os cancelados pelo prestador ficam fora — design.

### Em aberto

nada

### Passos

1. Rodar o `tsc` e os unitários e anotar no Andamento (base).
2. Use-case: filtro com `ENCERRADO`; JSDoc; testes no `.unit.spec.ts` (os dois de hoje que mudam de
   propósito e os dois do CA-18).
3. Swagger (descrição da rota em `solicitacao.routes.ts`) e `api/docs/Rotas.md`.
4. `tsc`, unitários e mutação manual.
5. Checagem manual pelo Swagger (seção 3).

### Ler antes de começar

- `api/src/domain/use-cases/orcamento/buscar-orcamentos-da-solicitacao/buscar-orcamentos-da-solicitacao.use-case.ts`
  e `buscar-orcamentos-da-solicitacao.use-case.unit.spec.ts`
- `api/src/domain/use-cases/orcamento/aceitar-orcamento/aceitar-orcamento.use-case.ts` (linha 71) e
  `api/src/domain/use-cases/solicitacao/atualizar-solicitacao/atualizar-solicitacao.use-case.ts` (linha 69):
  de onde vêm os encerrados
- `api/src/http/routes/solicitacao/solicitacao.routes.ts` (documentação do `GET /solicitacoes/{id}/orcamentos`)
- `api/docs/Rotas.md`

### Arquivos previstos

- Alterados: `buscar-orcamentos-da-solicitacao.use-case.ts` e `.unit.spec.ts`;
  `api/src/http/routes/solicitacao/solicitacao.routes.ts` (só a descrição da rota); `api/docs/Rotas.md`;
  esta task.
- Nenhum criado.

### Não deve mudar

- Os campos de `OrcamentoResposta` (o enum de `status` no Swagger já tem `encerrado`), o DTO e o mapper.
- As checagens de acesso da rota (404 sem solicitação, 403 para quem não é o dono) e a busca do nome (07).
- `AceitarOrcamentoUseCase` e `AtualizarSolicitacaoUseCase` (quem gera os encerrados).
- Repositórios, models, índices, seed e front.

Precisou alterar um arquivo fora dos previstos, uma dependência, um schema ou um contrato da API?
Pare e avise antes: isso é mudança de escopo e precisa ser aprovada (e registrada nesta task).

### Impacto

- **Contrato da API:** sim — `GET /solicitacoes/:id/orcamentos` passa a devolver itens com status
  `encerrado`; os campos não mudam e o status já existe no enum (Swagger e `Rotas.md`).
- **Banco:** não — mesma consulta (`buscarPorIdSolicitacao`); o filtro é em memória.
- **Front:** não — o front passa a mostrar os encerrados na `11-tela-do-pedido.md`; hoje nenhuma tela chama
  a rota.
- **Permissões e segurança:** não — a rota continua restrita à dona do pedido; os encerrados são orçamentos
  que ela recebeu.
- **Testes existentes que mudam de propósito:** sim — em `buscar-orcamentos-da-solicitacao.use-case.unit.spec.ts`,
  "deve retornar orçamentos pendentes e aceitos da solicitação" (passa a esperar o `encerrado` também, sem o
  `cancelado`) e "deve retornar array vazio se não houver orçamentos pendentes nem aceitos" (com `encerrado`
  e `cancelado`, passa a devolver o encerrado; vira "vazio só com cancelados"). Procurado por
  "BuscarOrcamentosDaSolicitacaoUseCase", "buscarDaSolicitacao" e "ENCERRADO" nos `.spec.ts`: o teste do
  controller usa o use-case mockado e não muda; não há teste de integração da rota.
- **Documentação:** sim — JSDoc do use-case, descrição da rota no Swagger e `api/docs/Rotas.md`.

Teste que quebrar e não estiver no eixo de testes é regressão até prova em contrário.

## 3. Como validar o que foi feito

**Antes de começar:** rode as suítes abaixo e anote o resultado no Andamento.

| Critério | Teste que prova |
|---|---|
| CA-18 | `buscar-orcamentos-da-solicitacao.use-case.unit.spec.ts` — "deve devolver o aceito e os encerrados do pedido encerrado, com o nome do prestador (CA-18)" |
| CA-18 | `buscar-orcamentos-da-solicitacao.use-case.unit.spec.ts` — "deve devolver os encerrados do pedido cancelado (CA-18)" |

Os dois falham no código de hoje (os encerrados saem da lista). Em cada um, a solicitação está no status
real do cenário (`encerrada` ou `cancelada`) e a lista tem também um `cancelado`, que não pode aparecer.

Comandos (Docker `node:22`, da raiz do projeto):

- `rtk docker run --rm -v "$PWD/api":/app -w /app node:22 npx tsc --noEmit`
- `rtk docker run --rm -v "$PWD/api":/app -w /app node:22 npm run test:unit`
- Integração: não muda nenhum repositório; roda só se o `tsc` ou os unitários acusarem algo fora do previsto.
- **Mutação manual:** tirar o `ENCERRADO` do filtro; trocar o `ENCERRADO` pelo `CANCELADO`; devolver todos
  os status, sem filtro; pular a busca do nome nos encerrados (4 mutantes; todos devem ser detectados).
- **Checagem manual** (do Juno, com a conta de cliente da demo, no `contrataai-api-dev`): cancelar pelo
  Swagger o pedido aberto do seed (`PATCH /solicitacoes/{id}` com `status: cancelada`), chamar
  `GET /solicitacoes/{id}/orcamentos` e conferir o item `encerrado` com o `nomePrestador`; depois, rodar
  `npm run seed:demo` em `api/` para recriar os dados de demo.

A task só está concluída com todos os comandos passando e a evidência registrada no fechamento.
"Terminei" sem evidência não conta: se uma checagem não pôde ser feita, diga qual e por quê.

## 4. Andamento

- 2026-12-04 — iniciar: aprovada pelo Juno; branch `feat/juno/fluxo-principal-da-demo-20` criada a partir da `main` no commit de base `3322c6a1`.
- 2026-12-04 — base de achados da governança (1):

```text
.agents/skills/spec/SKILL.md [AVISO] governanca.skill-pendente pendência: skill 'adr' citada, ainda não existe
```

- 2026-12-04 — o iniciar avisou "talvez spec" pelo critério 4 (contrato em mais de um recurso), por causa
  do eixo "Contrato da API: sim". Falso positivo, já dito na abertura: só `GET /solicitacoes/:id/orcamentos`
  muda; segue como task. O Juno pediu para iniciar e implementar nesta sessão (não na principal).
- 2026-12-04 — testes antes de começar (Docker `node:22`, no `3322c6a1`, antes de qualquer edição):
  `tsc --noEmit` sem erro; unitários 82 suítes / 473 testes passando.
- 2026-12-04 — implementação: filtro do use-case por uma lista `STATUS_VISIVEIS` (`pendente`, `aceito`,
  `encerrado`) e JSDoc; os dois testes de hoje ajustados e os dois do CA-18; descrição da rota no Swagger e
  `Rotas.md`.
- 2026-12-04 — testes no fim: `tsc --noEmit` sem erro; unitários 82 suítes / 475 testes (+2), todos
  passando. Integração não rodada: nenhum repositório mudou (seção 3).
- 2026-12-04 — mutação manual (um mutante por vez, só a suíte do use-case, arquivo restaurado e conferido com
  `cmp`): sem `ENCERRADO` no filtro (o código de antes) → 3 falhas, entre elas os dois do CA-18;
  `ENCERRADO` trocado por `CANCELADO` → 4 falhas; sem filtro → 4 falhas; encerrados sem a busca do nome →
  1 falha ("deve devolver o aceito e os encerrados do pedido encerrado, com o nome do prestador (CA-18)").
  4 mutantes, 4 detectados.
- 2026-12-04 — checagem manual: o `PATCH /solicitacoes/{id}` não aparece no Swagger (bug já estacionado, YAML
  da descrição em `solicitacao.routes.ts:195`), então o Juno cancelou o pedido aberto da demo (`…66f4`) por
  `curl`, com o prefixo `/contrataai-api`. A primeira chamada ao `GET` devolveu `[]`: o `contrataai-api-dev`
  roda `ts-node` sem recarregar e ainda estava com o código da `main` (o banco já tinha o orçamento `…66f5`
  como `encerrado`). Com o container reiniciado, o Juno chamou `GET /solicitacoes/{id}/orcamentos` pelo
  Swagger: 200 com o orçamento `…66f5`, `"status": "encerrado"` e `"nomePrestador": "Carlos Pereira"`.
- 2026-12-04 — encerrada: aprovada pelo Juno; governança sem erro novo (1 antigos).

## 5. Fechamento

- **O que foi feito:** `GET /solicitacoes/:id/orcamentos` passa a devolver também os orçamentos `encerrado`
  (fechados pelo aceite de outro ou pelo cancelamento do pedido), com `nomePrestador` como os outros; os
  `cancelado` pelo prestador continuam fora. JSDoc, descrição da rota no Swagger e `Rotas.md` acompanham.
- **Arquivos alterados:** os 5 previstos e nenhum outro: `buscar-orcamentos-da-solicitacao.use-case.ts` e
  `.unit.spec.ts`, `solicitacao.routes.ts`, `api/docs/Rotas.md` e esta task.
- **Decisões tomadas no caminho:** o filtro virou uma constante `STATUS_VISIVEIS: StatusOrcamentoTipo[]` no
  topo do use-case, em vez de três comparações com `||`, no jeito das `transicoesPermitidas` dos use-cases
  de atualização; o teste geral passou a conferir os ids na ordem (antes, só os status com `arrayContaining`).
- **Testes antes de começar:** `tsc` ok; unitários 82 suítes / 473 testes; todos passando.
- **Testes no fim:** `tsc` ok; unitários 82 suítes / 475 testes (+2); todos passando. Integração não rodada
  (nenhum repositório mudou). Mutação manual: 4 mutantes, 4 detectados.
- **Evidência por critério:** CA-18 → "deve devolver o aceito e os encerrados do pedido encerrado, com o nome
  do prestador (CA-18)" e "deve devolver os encerrados do pedido cancelado (CA-18)" passando (e falhando no
  código de antes, mutante 1).
- **Checagens não feitas:** integração, não rodada por não haver mudança em repositório. A checagem manual foi
  feita pelo Juno, com o cancelamento por `curl` porque o `PATCH /solicitacoes/{id}` some do Swagger (bug
  estacionado): `GET /solicitacoes/{id}/orcamentos` devolveu o orçamento `encerrado` com
  `nomePrestador: "Carlos Pereira"`.
- **Ficou para depois:** a tela mostrar os encerrados (`11-tela-do-pedido.md`); seed de demo com mais de um
  prestador (categorias diferentes e dois na mesma) e a visão do prestador quando a cliente escolhe outro
  orçamento: pedido do Juno na abertura, estacionado para a sessão da spec.
- **Commits entregues:**

  ```text
  feat(orcamento): Inclui os orçamentos encerrados na lista do pedido

  - GET /solicitacoes/:id/orcamentos devolve também os orçamentos
    encerrados, com o nome do prestador; os cancelados pelo prestador
    continuam fora;
  - JSDoc do use-case, descrição da rota no Swagger e Rotas.md
    acompanham.

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/20-orcamentos-encerrados-pedido.md
  ```

  Arquivos:
  - `api/src/domain/use-cases/orcamento/buscar-orcamentos-da-solicitacao/buscar-orcamentos-da-solicitacao.use-case.ts`
  - `api/src/domain/use-cases/orcamento/buscar-orcamentos-da-solicitacao/buscar-orcamentos-da-solicitacao.use-case.unit.spec.ts`
  - `api/src/http/routes/solicitacao/solicitacao.routes.ts`
  - `api/docs/Rotas.md`

  ```text
  docs(orcamento): Fecha a task dos orçamentos encerrados no pedido

  - fechamento da task 20 com os testes de antes e depois e a mutação
    manual (4 mutantes, 4 detectados).

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/20-orcamentos-encerrados-pedido.md
  ```

  Arquivos:
  - `.agents/docs/specs/2026-12-01-fluxo-principal-da-demo/tasks/20-orcamentos-encerrados-pedido.md`
