# Task: Seed de demo com contratos em vários status

- **Status:** `aberta`
- **Criado em:** 2026-12-04
- **Atualizado em:** 2026-12-04 — criação
- **Tipo:** `feat`
- **Alcance:** `só API`
- **Modo:** `agente implementa, Juno revisa`
- **Spec:** [spec.md](../spec.md) · [design.md](../design.md)
- **Bloqueada por:** nenhuma
- **Branch:** `feat/juno/fluxo-principal-da-demo-09`

## 1. Contexto e critérios

### Problema

O `npm run seed:demo` recria só um pedido aberto e um orçamento pendente. Sem nenhum contrato, as abas de
"Meus contratos" (`14-meus-contratos.md`) e o detalhe do contrato (`13-detalhe-contrato.md`) só têm conteúdo
depois de um aceite feito à mão, e só num status (`aguardando_inicio`). Não dá para ver as telas com
contratos concluídos, cancelados ou em andamento.

### Objetivo

Depois do `npm run seed:demo`, a cliente e o prestador de demo têm, além do pedido aberto com o orçamento
pendente (o fluxo da apresentação, que não muda), três pedidos `encerrada`, cada um com um orçamento `aceito`
e um contrato: um `concluido`, um `cancelado` e um `em_andamento`. As datas são relativas ao momento do seed
e seguem a ordem real (pedido → orçamento → aceite → conclusão). Rodar o seed de novo volta ao mesmo estado,
sem duplicar nada e sem tocar em outras contas.

### Referências

- Spec: CA-14 (ampliado na abertura desta task: concluído, cancelado e em andamento); decisão fechada dos
  dados de demo (mesma data).
- Design: linha do seed de demo na tabela de infra; estratégia de testes (integração do seed).
- Task do seed: `2026-12-01-seed-demo.md` (tarefa avulsa concluída: trava do banco `-dev`, apagar e
  recriar só as contas de demo, testes de integração com `MongoMemoryServer`).
- Regras reais que o seed imita: `AceitarOrcamentoUseCase` (orçamento `aceito` com `data_aceite`,
  solicitação `encerrada`, contrato com `ciencia_pagamento` e `whatsapp_liberado` em `true` e
  `prazo_estimado` = aceite + horas do orçamento); `Contrato.concluir()` (`data_conclusao` só no concluído);
  `CancelarContratoUseCase` (`motivo_cancelamento` e `cancelado_por` = id do usuário que cancelou).

### Critérios de aceite

CA-14 (inteiro: os três contratos nos dados de demo; as abas que os mostram são da `14-meus-contratos.md`).

## 2. O que fazer nesta tarefa

### Fica fora

- Contrato `aguardando_inicio`: nasce do aceite feito na apresentação, pelo fluxo real.
- Contrato `aguardando_confirmacao`, problema relatado, extensão de prazo e avaliações: fora do fluxo da demo.
- A flag de reputação que o cancelamento real pode incrementar (`reputacao_flag_cancelamento`): o seed grava
  o contrato já cancelado, sem passar pelo use-case; a cliente de demo fica com a flag em 0.
- Contas, prestadores ou categorias novas: tudo entre as duas contas de demo, em "Pedreiro".
- Mudar a trava do banco `-dev`, a senha ou o que o seed apaga.
- O front.

### Decisões

- **Três pares encerrados, um por status:** cada contrato tem o seu pedido (`encerrada`, "Pedreiro",
  descrição própria) e o seu orçamento (`aceito`, com `data_aceite`), como o aceite real deixa — spec, CA-14
  ampliado, rodada da abertura, Q1, 2026-12-04; descartado: só o concluído (a aba "Ativos" ficaria vazia até
  o aceite na apresentação).
- **Datas relativas ao momento do seed**, em dias antes de agora, na ordem real: pedido, orçamento, aceite e
  (no concluído) conclusão; o `prazo_estimado` é aceite + horas do orçamento, como no aceite real; o em
  andamento tem o prazo ainda no futuro e `data_inicio_estimada` no passado — descartado: datas fixas
  (envelhecem; a demo parece antiga) — rodada da abertura, Q2, 2026-12-04.
- **Cancelado pela cliente:** `motivo_cancelamento` com um texto curto e `cancelado_por` = id do usuário da
  cliente, como grava o `CancelarContratoUseCase` — proposta desta task.
- **Dados no objeto `DEMO`:** os três pares (descrição, valor, horas, status e os dias de cada data) entram
  no `DEMO` do `demo.seed.ts`, como os dados fixos de hoje — padrão vigente.
- **`ResumoDemo` com os ids dos contratos** e o `seed-demo.ts` imprimindo os três (id e status), como já faz
  com o pedido e o orçamento — padrão vigente.
- **Gravação pelos models**, como o seed já faz (sem passar pelos use-cases) — padrão vigente.

### Em aberto

nada

### Passos

1. Rodar o `tsc`, os unitários e a integração e anotar no Andamento (base).
2. `demo.seed.ts`: os três pares no `DEMO`, a criação em `semearDemo` (pedido → orçamento → contrato, datas
   relativas) e os ids no `ResumoDemo`; JSDoc do `semearDemo` com o estado novo.
3. `demo.seed.integration.spec.ts`: teste do CA-14 e os dois testes de hoje com o estado novo.
4. `seed-demo.ts`: imprimir os contratos.
5. `README.md` (seção "Dados da demo"): o estado novo.
6. `tsc`, unitários, integração, mutação e o `npm run seed:demo` duas vezes no banco de dev.

### Ler antes de começar

- `api/src/infra/seed/demo.seed.ts`, `demo.seed.integration.spec.ts`, `demo.seed.unit.spec.ts` e `seed-demo.ts`
- `api/src/infra/models/contrato/contrato.model.ts`, `api/src/infra/models/orcamento/orcamento.model.ts` e
  `api/src/infra/models/solicitacao/solicitacao.model.ts`
- `api/src/domain/use-cases/orcamento/aceitar-orcamento/aceitar-orcamento.use-case.ts`
- `api/src/domain/use-cases/contrato/cancelar-contrato/cancelar-contrato.use-case.ts`
- `api/src/domain/entities/contrato/contrato.entity.ts` (`concluir()` e `cancelar()`)
- `README.md` (seção "Dados da demo")

### Arquivos previstos

- Alterados: `api/src/infra/seed/demo.seed.ts`; `api/src/infra/seed/demo.seed.integration.spec.ts`;
  `api/src/infra/seed/seed-demo.ts`; `README.md`; esta task.
- Nenhum criado. (O `spec.md` e o `design.md` foram atualizados na abertura, antes desta task.)

### Não deve mudar

- A trava `validarAmbienteDemo` e o `demo.seed.unit.spec.ts`.
- O `apagarDadosDaDemo`: ele já apaga contratos, extensões, avaliações, orçamentos e solicitações das contas
  de demo, e os pares novos são dessas contas.
- O pedido aberto e o orçamento pendente da apresentação (dados e status).
- Os dados de outras contas.
- Models, índices, use-cases e rotas.

Precisou alterar um arquivo fora dos previstos, uma dependência, um schema ou um contrato da API?
Pare e avise antes: isso é mudança de escopo e precisa ser aprovada (e registrada nesta task).

### Impacto

- **Contrato da API:** não.
- **Banco:** sim — o seed de demo cria 3 solicitações, 3 orçamentos e 3 contratos a mais no banco `*-dev`;
  nenhum campo, schema ou índice muda.
- **Front:** não — nenhum código; as telas passam a mostrar 4 pedidos (1 aberto, 3 encerrados) e 3 contratos
  da demo.
- **Permissões e segurança:** não — a trava do banco `-dev` e a senha não mudam.
- **Testes existentes que mudam de propósito:** sim — em `demo.seed.integration.spec.ts`, "deve criar as
  contas, a solicitação e o orçamento da demo (CA-01)" esperava 1 solicitação e 1 orçamento e passa a
  conferir o par aberto entre os 4 (o `resumo` ganha os ids dos contratos); "deve voltar ao estado inicial
  sem tocar em outras contas (CA-02)" esperava 1 solicitação, 1 orçamento e 0 contratos depois de recriar e
  passa a esperar o estado novo (4, 4 e 3, sem duplicar), mantendo o resto (ensaio apagado, outras contas
  iguais). Procurado por "semearDemo", "ResumoDemo" e "DEMO" nos `.spec.ts`: só esses dois e o unitário da
  trava, que não muda.
- **Documentação:** sim — `README.md`, seção "Dados da demo".

Teste que quebrar e não estiver no eixo de testes é regressão até prova em contrário.

## 3. Como validar o que foi feito

**Antes de começar:** rode as suítes abaixo e anote o resultado no Andamento.

| Critério | Teste que prova |
|---|---|
| CA-14 | `demo.seed.integration.spec.ts` — "deve criar os contratos concluído, cancelado e em andamento da demo (CA-14)" |
| CA-14 | `demo.seed.integration.spec.ts` — "deve manter as datas de cada contrato na ordem do fluxo real (CA-14)" |

O primeiro confere, para cada status: as partes (cliente e prestador de demo); o pedido próprio `encerrada` e
o orçamento próprio `aceito` ligados ao contrato; `ciencia_pagamento` e `whatsapp_liberado` em `true`;
`data_conclusao` só no concluído; `motivo_cancelamento` e `cancelado_por` (= id da cliente) só no cancelado.
O segundo confere, com a hora do teste como referência: pedido < orçamento < aceite < agora; `prazo_estimado`
= aceite + horas do orçamento; conclusão entre o aceite e agora; o prazo do em andamento no futuro. Valores
esperados escritos à mão (status, `true`, ordem), nunca lidos do próprio `DEMO`, salvo os ids que só o seed
conhece. Os dois falham hoje (o seed não cria contrato).

Comandos (Docker `node:22`, da raiz do projeto):

- `rtk docker run --rm -v "$PWD/api":/app -w /app node:22 npx tsc --noEmit`
- `rtk docker run --rm -v "$PWD/api":/app -w /app node:22 npm run test:unit`
- `rtk docker run --rm -v "$PWD/api":/app -w /app node:22 npm run test:integration -- --runInBand`
- **Mutação manual:** concluído sem `data_conclusao`; cancelado sem `motivo_cancelamento`; contrato ligado ao
  pedido aberto em vez do seu pedido encerrado; aceite depois da conclusão (datas trocadas); o
  `apagarDadosDaDemo` deixar de apagar os contratos, e a recriação duplicar (5 mutantes; todos devem ser
  detectados).
- **Checagem manual:** `npm run seed:demo` duas vezes no banco de dev (a saída lista os três contratos) e
  `GET /contratos` pelo Swagger com a conta de cliente: 3 contratos, com o resumo da `08-resumo-contratos.md`.
  Sem as contas de demo para o agente, a chamada fica para a revisão do Juno.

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
