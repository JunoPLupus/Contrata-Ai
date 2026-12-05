# Task: API: idContrato no aceite e no orçamento aceito do pedido

- **Status:** `aberta`
- **Criado em:** 2026-12-05
- **Atualizado em:** 2026-12-05 — criação
- **Tipo:** `feat`
- **Alcance:** `só API`
- **Modo:** `agente implementa, Juno revisa`
- **Spec:** [spec.md](../spec.md) · [design.md](../design.md)
- **Bloqueada por:** nenhuma
- **Branch:** `feat/juno/fluxo-principal-da-demo-25`

## 1. Contexto e critérios

### Problema

Para levar a cliente ao contrato (task 22), o front precisa do id dele, e a API não o entrega em lugar nenhum
perto do pedido. O `AceitarOrcamentoUseCase` cria o contrato pelo `CriarContratoUseCase`, que devolve o
contrato criado, mas descarta o retorno e devolve só o orçamento. A lista de orçamentos do pedido
(`GET /solicitacoes/:id/orcamentos`) também não diz qual é o contrato do aceito. Hoje o único caminho seria o
`GET /contratos`, que monta o resumo de todos os contratos da pessoa (2 + 5 consultas por contrato) para achar
um.

### Objetivo

- `PATCH /orcamentos/:id/aceitar` devolve o orçamento aceito com o `idContrato` do contrato criado no aceite.
- `GET /solicitacoes/:id/orcamentos` devolve o orçamento `aceito` com o `idContrato` do contrato do pedido; os
  outros orçamentos vêm sem o campo. Sem orçamento aceito, a rota não busca contrato nenhum.
- Campo opcional, só acrescentado: quem usa as duas rotas hoje continua funcionando.

### Referências

- Spec: CA-06 (aceite leva ao contrato) e CA-08 (pedido aceito leva ao contrato); esta task entrega a parte da
  API, e a tela é da `22-pedido-leva-ao-contrato.md`.
- Design: decisão "O front acha o contrato pelo `idContrato` que a API devolve" (abertura da 22, Q4,
  2026-12-05), tabelas da seção 2 e nota **25** da lista.
- `07-nome-prestador-orcamentos.md` e `20-orcamentos-encerrados-pedido.md`: o mesmo use-case da lista, com o
  campo opcional `nomePrestador` no padrão a seguir.
- ADR `api/docs/adr/013-agregado-orcamento-e-aceite.adoc` (o aceite cria o contrato).

### Critérios de aceite

CA-06, CA-08 (só a parte da API: o id do contrato; a navegação até ele é provada na `22-pedido-leva-ao-contrato.md`).

## 2. O que fazer nesta tarefa

### Fica fora

- A tela do pedido (ir ao contrato depois do aceite, o "Ver contrato"): `22-pedido-leva-ao-contrato.md`.
- Mudar as outras rotas de orçamento (`GET /orcamentos/:id`, `GET /orcamentos`, `PATCH /orcamentos/:id`) e as de
  contrato.
- O id malformado responder 404 (task avulsa da API, anotada no fechamento da `13-detalhe-contrato.md`).
- Índice novo no Mongo: a busca do contrato pela solicitação roda uma vez por pedido aceito, numa coleção
  pequena.

### Decisões

- **`idContrato` no aceite e no orçamento aceito da lista**, campo opcional — descartados: o front procurar em
  `GET /contratos` (resumo de todos os contratos para achar um); só no aceite (o "Ver contrato" pagaria a
  lista); devolver o contrato no lugar do orçamento (quebra a resposta) — abertura da 22, Q4, 2026-12-05
  (design).
- **Aceite:** o use-case guarda o retorno do `CriarContratoUseCase` e devolve o orçamento com o `idContrato`,
  por `Object.assign` num tipo `Orcamento & { … }` exportado, como o `nomePrestador` — padrão vigente
  (design, "Campos novos nas respostas da API").
- **Lista do pedido:** método novo `buscarPorIdSolicitacao(idSolicitacao): Promise<Contrato | null>` no
  repositório de contratos (interface, implementação Mongo e o mock do `ContratoMother`); o use-case da lista
  recebe o repositório de contratos e só chama o método quando um dos orçamentos visíveis é `aceito` — design,
  tabela "Infra". Um pedido tem no máximo um contrato: o aceite encerra a solicitação e só aceita pedido
  aberto.
- **Contrato não achado** (orçamento aceito sem contrato, dado antigo ou apagado): o aceito vem sem o
  `idContrato`, como o `nomePrestador` ausente — riscos do design ("campos opcionais").
- **Mapper e DTO:** `OrcamentoRespostaDTO` ganha `idContrato?`; o `OrcamentoMapper.paraRespostaDTO` copia o campo
  (as outras rotas, que não o preenchem, continuam sem ele).

### Em aberto

nada

### Passos

1. Rodar `tsc`, unitários e integração e anotar no Andamento (base).
2. Repositório de contratos: `buscarPorIdSolicitacao` na interface, na implementação Mongo, no mock do
   `ContratoMother` e no teste de integração.
3. `AceitarOrcamentoUseCase`: devolver o orçamento com o `idContrato`; ajustar os testes que chegam ao fim do
   aceite (o mock do `CriarContratoUseCase` passa a devolver um contrato).
4. `BuscarOrcamentosDaSolicitacaoUseCase`: o aceito com o `idContrato`; injeção do repositório de contratos no
   `container.ts` e no teste.
5. DTO, mapper e testes do controller (as duas rotas devolvem o campo).
6. Swagger (`OrcamentoResposta.idContrato`, dizendo em quais rotas vem) e `api/docs/Rotas.md`.
7. `tsc`, unitários, integração, mutação manual e a checagem pelo Swagger pronta para o Juno.

### Ler antes de começar

- `api/src/domain/use-cases/orcamento/aceitar-orcamento/aceitar-orcamento.use-case.ts` e `.unit.spec.ts`
- `api/src/domain/use-cases/orcamento/buscar-orcamentos-da-solicitacao/buscar-orcamentos-da-solicitacao.use-case.ts`
  e `.unit.spec.ts` (o `nomePrestador`, modelo do campo opcional)
- `api/src/domain/use-cases/contrato/criar-contrato/criar-contrato.use-case.ts` (devolve o contrato criado)
- `api/src/domain/repositories/contrato.repository.ts`,
  `api/src/infra/repositories/contrato/contrato-mongodb.repository.impl.ts` e
  `api/src/infra/repositories/contrato/contrato-mongodb.integration.spec.ts`
- `api/src/test-helpers/contrato.mother.ts` (mock do repositório)
- `api/src/http/controllers/orcamento/orcamento.controller.ts` e `.unit.spec.ts`
- `api/src/http/mappers/orcamento/orcamento.mapper.ts` e `api/src/http/dto/orcamento/orcamento-resposta.dto.ts`
- `api/src/shared/container.ts`
- `api/src/http/docs/swagger.config.ts` (`OrcamentoResposta`) e `api/docs/Rotas.md`

### Arquivos previstos

- Alterados:
  - `api/src/domain/repositories/contrato.repository.ts`
  - `api/src/infra/repositories/contrato/contrato-mongodb.repository.impl.ts` e
    `contrato-mongodb.integration.spec.ts`
  - `api/src/test-helpers/contrato.mother.ts`
  - `api/src/domain/use-cases/orcamento/aceitar-orcamento/aceitar-orcamento.use-case.ts` e `.unit.spec.ts`
  - `api/src/domain/use-cases/orcamento/buscar-orcamentos-da-solicitacao/buscar-orcamentos-da-solicitacao.use-case.ts`
    e `.unit.spec.ts`
  - `api/src/http/dto/orcamento/orcamento-resposta.dto.ts`
  - `api/src/http/mappers/orcamento/orcamento.mapper.ts`
  - `api/src/http/controllers/orcamento/orcamento.controller.unit.spec.ts`
  - `api/src/shared/container.ts`
  - `api/src/http/docs/swagger.config.ts`
  - `api/docs/Rotas.md`
  - esta task

### Não deve mudar

- As checagens do aceite (dono, solicitação aberta, orçamento pendente), a ordem das escritas e o contrato
  criado (campos, `cienciaPagamento`, `whatsappLiberado`, prazo).
- Os campos que as rotas já devolvem e o filtro de status da lista do pedido (task 20).
- O `ContratoModel` e os índices do Mongo.
- O front (`web/`).

Precisou alterar um arquivo fora dos previstos, uma dependência, um schema ou um contrato da API?
Pare e avise antes: isso é mudança de escopo e precisa ser aprovada (e registrada nesta task).

### Impacto

- **Contrato da API:** sim — `PATCH /orcamentos/:id/aceitar` e `GET /solicitacoes/:id/orcamentos` acrescentam
  o `idContrato` opcional (Swagger e `Rotas.md`); nada quebra para quem usa.
- **Banco:** não — uma busca de leitura nova na coleção de contratos; nenhum campo ou índice muda.
- **Front:** não — o `web/` passa a usar o campo na 22.
- **Permissões e segurança:** não — as duas rotas mantêm as checagens (cliente dona da solicitação); o
  `idContrato` só chega a quem já é parte do contrato.
- **Testes existentes que mudam de propósito:** sim — em `aceitar-orcamento.use-case.unit.spec.ts`, os testes
  que chegam ao fim do aceite precisam do mock do `CriarContratoUseCase` devolvendo um contrato (hoje devolve
  `undefined`, que o código novo lê); o `BuscarOrcamentosDaSolicitacaoUseCase` ganha um parâmetro no construtor
  (o `beforeEach` do teste muda). Procurado por `AceitarOrcamentoUseCase`, `BuscarOrcamentosDaSolicitacaoUseCase`
  e o mock do `ContratoMother` nos `.spec.ts` (16 arquivos): o `orcamento.controller.unit.spec.ts` só ganha
  testes; os 12 specs de contrato, avaliação e extensão de prazo usam o mock do `ContratoMother`, que ganha o
  método novo sem mudar o que eles provam.
- **Documentação:** sim — Swagger e `api/docs/Rotas.md`.

Teste que quebrar e não estiver no eixo de testes é regressão até prova em contrário.

## 3. Como validar o que foi feito

**Antes de começar:** rode as suítes abaixo e anote o resultado no Andamento.

| Critério | Teste que prova |
|---|---|
| CA-06 | `aceitar-orcamento.use-case.unit.spec.ts` — "deve devolver o orçamento aceito com o idContrato do contrato criado (CA-06)" |
| CA-08 | `buscar-orcamentos-da-solicitacao.use-case.unit.spec.ts` — "deve devolver o orçamento aceito com o idContrato do contrato do pedido (CA-08)" |

Os dois falham no código de hoje (o campo não existe). Também, sem critério próprio: o pedido sem aceito não
busca contrato e nenhum orçamento traz o campo; o aceito sem contrato achado vem sem o campo; o controller
devolve o `idContrato` nas duas rotas; o `buscarPorIdSolicitacao` acha o contrato da solicitação e devolve
`null` sem ele (integração). Valores esperados escritos à mão.

Comandos (Docker `node:22`, da raiz do projeto, com `--memory=1500m`):

- `rtk docker run --rm --memory=1500m -v "$PWD/api":/app -w /app node:22 npx tsc --noEmit`
- `rtk docker run --rm --memory=1500m -v "$PWD/api":/app -w /app node:22 npm run test:unit -- --maxWorkers=1`
- `rtk docker run --rm --memory=1500m -v "$PWD/api":/app -w /app node:22 npm run test:integration -- --runInBand`
- **Mutação manual:** o aceite devolvendo o orçamento sem o `idContrato`; o `idContrato` em todos os orçamentos
  da lista (não só no aceito); a busca do contrato mesmo sem aceito; o mapper sem copiar o campo; o
  `buscarPorIdSolicitacao` sem o filtro pela solicitação (5 mutantes; todos devem ser detectados).
- **Checagem manual** (do Juno, pelo Swagger do `contrataai-api-dev`, com a cliente de demo; seed por
  `docker exec -e DEMO_SENHA=… contrataai-api-dev npm run seed:demo`): aceitar o orçamento pendente do seed
  (`PATCH /orcamentos/{id}/aceitar`) e ver o `idContrato`; abrir `GET /contratos/{idContrato}` e conferir que é o
  contrato do aceite; chamar `GET /solicitacoes/{id}/orcamentos` do mesmo pedido e ver o mesmo `idContrato` só no
  aceito; rodar o seed de novo no fim.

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
