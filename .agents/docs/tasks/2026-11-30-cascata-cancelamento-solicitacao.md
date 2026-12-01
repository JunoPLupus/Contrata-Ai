# Task: Encerrar os orçamentos pendentes ao cancelar a solicitação

- **Status:** `aberta`
- **Criado em:** 2026-11-30
- **Atualizado em:** 2026-11-30 — criação
- **Tipo:** `feat`
- **Alcance:** `só API`
- **Modo:** `agente implementa, Juno revisa`
- **Spec:** não se aplica
- **Bloqueada por:** não se aplica
- **Branch:** `feat/juno/cascata-cancelamento-solicitacao`

## 1. Contexto e critérios

### Problema

Cancelar a solicitação não mexe nos orçamentos: os `pendente` ficam pendentes para sempre (o aceite já é recusado desde o #58, mas o prestador ainda os edita).

### Objetivo

A transição `aberta → cancelada` no `PATCH /solicitacoes/:id` passa os orçamentos `pendente` da solicitação para `encerrado`, depois de gravar a solicitação.

### Referências

Decisão 2B (notas do Juno); task `2026-11-18-aceite-exige-solicitacao-aberta.md`; ADR 012 e ADR 013.

### CA-01: Cancelar encerra só os orçamentos pendentes

- **Dado** uma solicitação `aberta` do cliente logado com 2 orçamentos `pendente` e 1 `cancelado`
- **Quando** o cliente envia `status: 'cancelada'`
- **Então** a solicitação fica `cancelada`, os 2 pendentes ficam `encerrado` e o `cancelado` não é regravado

### CA-02: A solicitação é gravada antes dos orçamentos

- **Dado** uma solicitação `aberta` com um orçamento `pendente` e a gravação do orçamento falhando
- **Quando** o cliente cancela a solicitação
- **Então** a solicitação já foi gravada como `cancelada` antes da tentativa no orçamento, e o erro é propagado

## 2. O que fazer nesta tarefa

### Fica fora

- Transação com rollback (Mongo só faz em replica set; pede ADR e Unit of Work): estacionamento "Transações".
- Unificar o laço com o do `aceitar-orcamento`: `refactor` futuro, se a repetição incomodar.
- Notificar os prestadores (notificações ainda não existem).
- Corrigir orçamentos pendentes de solicitações já canceladas (banco de dev sem dados reais).

### Decisões

- Orçamentos pendentes vão para `encerrado` — descartada: `cancelado` (é o status de quando o prestador retira o orçamento) — rodada de 2026-11-30.
- Cascata dentro do `AtualizarSolicitacaoUseCase`, só na transição para `cancelada`, com o `IOrcamentoRepository` injetado — descartadas: use-case novo usado também pelo aceite (duas responsabilidades) e `updateMany` no repositório (regra de status na infra) — rodada de 2026-11-30.
- Grava a solicitação antes dos orçamentos — descartada: orçamentos primeiro (falha no meio deixaria orçamentos encerrados com a solicitação aberta) — rodada de 2026-11-30.

### Em aberto

nada

### Passos

1. `AtualizarSolicitacaoUseCase` recebe `IOrcamentoRepository`; depois de `solicitacaoRepository.atualizar`, se a transição foi para `cancelada`, busca por `buscarPorIdSolicitacao` e grava `encerrado` nos `pendente`.
2. `container.ts` passa o `orcamentoRepository`.
3. Testes dos CAs e um teste de que só mudar a descrição não busca orçamentos.
4. Swagger do `PATCH /solicitacoes/{id}` (descrição da cascata) e seção "Atualização" no ADR 012.

### Ler antes de começar

- `api/src/domain/use-cases/solicitacao/atualizar-solicitacao/atualizar-solicitacao.use-case.ts`
- `api/src/domain/use-cases/orcamento/aceitar-orcamento/aceitar-orcamento.use-case.ts`
- `api/src/test-helpers/orcamento.mother.ts`
- `api/docs/adr/010-duplicidade-index-banco.adoc` (modelo da seção de atualização)

### Arquivos previstos

- `api/src/domain/use-cases/solicitacao/atualizar-solicitacao/atualizar-solicitacao.use-case.ts` e `.unit.spec.ts`
- `api/src/shared/container.ts`
- `api/src/http/routes/solicitacao/solicitacao.routes.ts`
- `api/docs/adr/012-patch-unificado-solicitacao.adoc`

### Não deve mudar

- `aceitar-orcamento` (a transição para `encerrada` não dispara esta cascata) e `atualizar-orcamento`.
- Contrato do `PATCH /solicitacoes/:id` (body e resposta).

Precisou alterar um arquivo fora dos previstos, uma dependência, um schema ou um contrato da API?
Pare e avise antes: isso é mudança de escopo e precisa ser aprovada (e registrada nesta task).

### Impacto

- **Contrato da API:** não (mesmo body e resposta; muda o efeito nos orçamentos)
- **Banco:** não (nenhum campo ou schema novo)
- **Front:** não
- **Permissões e segurança:** não
- **Testes existentes que mudam de propósito:** sim — `atualizar-solicitacao.use-case.unit.spec.ts` constrói o use-case com o mock do repositório de orçamento; "deve cancelar uma solicitação aberta" passa a mockar `buscarPorIdSolicitacao`
- **Documentação:** sim — Swagger do `PATCH /solicitacoes/{id}` e ADR 012

Teste que quebrar e não estiver no eixo de testes é regressão até prova em contrário.

## 3. Como validar o que foi feito

**Antes de começar:** rode as suítes que a task afeta (lista abaixo) e anote o resultado no
Andamento. Assim, o que já estava quebrado não se confunde com o que a task quebrou.

| Critério | Teste que prova |
|---|---|
| CA-01 | `atualizar-solicitacao.use-case.unit.spec.ts` — "deve encerrar só os orçamentos pendentes ao cancelar (CA-01)" |
| CA-02 | `atualizar-solicitacao.use-case.unit.spec.ts` — "deve gravar a solicitação cancelada antes dos orçamentos (CA-02)" |

Comandos (em `api/`, Docker `node:22`):

- `rtk npx tsc --noEmit`
- `rtk npm run test:unit`
- `rtk npm run test:integration -- --runInBand`
- **Mutação manual:** encerrar também o `cancelado`; cascata em qualquer mudança de status; orçamentos antes da solicitação; status `cancelado` no lugar de `encerrado`.
- **Checagem manual:** no Mongo de dev, solicitação com orçamento pendente, `PATCH` com `status: 'cancelada'` e conferir o orçamento `encerrado`.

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
