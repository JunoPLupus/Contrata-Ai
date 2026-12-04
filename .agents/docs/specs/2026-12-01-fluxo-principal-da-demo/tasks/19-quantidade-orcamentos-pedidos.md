# Task: API: quantidade de orçamentos nos pedidos da cliente

- **Status:** `concluída`
- **Criado em:** 2026-12-04
- **Atualizado em:** 2026-12-04 — concluída (aprovada pelo Juno)
- **Tipo:** `feat`
- **Alcance:** `só API`
- **Modo:** `agente implementa, Juno revisa`
- **Spec:** [spec.md](../spec.md) · [design.md](../design.md)
- **Bloqueada por:** nenhuma
- **Branch:** `feat/juno/fluxo-principal-da-demo-19`

## 1. Contexto e critérios

### Problema

`GET /solicitacoes` devolve os pedidos da cliente sem dizer quantos orçamentos cada um recebeu. O card de
"Meus pedidos" (task 10) precisa mostrar essa quantidade, e o front só a teria com uma chamada a mais por
pedido.

### Objetivo

Cada item de `GET /solicitacoes` passa a trazer `qtdOrcamentos`: o número de orçamentos que o pedido
recebeu, de qualquer status, contado em lote por uma agregação no repositório de orçamentos (sempre 2
consultas, qualquer que seja o número de pedidos). Os campos que a rota já devolve não mudam.

### Referências

- Spec: decisão fechada do card do pedido (quantidade vinda da API, conversa de 2026-12-03); CA-01.
- Design: decisão "Quantidade de orçamentos" (contagem em lote, reaberta na abertura desta task,
  2026-12-04); linhas de `BuscarSolicitacoesClienteLogadoUseCase`, do repositório de orçamentos e de
  `GET /solicitacoes` nas tabelas; "Campos novos nas respostas da API são opcionais e só acrescentados,
  montados no use-case como o `whatsappPrestador`".
- `api/src/domain/use-cases/contrato/buscar-contrato-por-id/buscar-contrato-por-id.use-case.ts` (modelo do
  tipo `Entidade & { … }`) e `api/src/http/mappers/contrato/contrato.mapper.ts` (modelo do campo extra no
  mapper).
- `api/src/infra/repositories/prestador/prestador-mongodb.repository.impl.ts` (agregação já usada no projeto).

### Critérios de aceite

CA-01 (só a parte da quantidade de orçamentos: a API passa a informá-la; o card é da `10-meus-pedidos.md`).

## 2. O que fazer nesta tarefa

### Fica fora

- O card de "Meus pedidos" mostrar a quantidade: `10-meus-pedidos.md`.
- Quantidade em `GET /solicitacoes/:id`, em `/solicitacoes/disponiveis` ou na resposta do cadastro: a spec
  só pede na lista da cliente.
- Ordenar a lista: o front ordena (`10-meus-pedidos.md`).
- Nomes em lote (prestador, cliente) para a 07 e a 08: continuam um por item, estacionados.

### Decisões

- **Contagem em lote por agregação** num método novo do repositório de orçamentos,
  `contarPorIdsSolicitacao(ids: string[]): Promise<Map<string, number>>`: `$match` com `id_solicitacao` em
  `$in` (usa o índice `{ id_solicitacao: 1, id_prestador: 1 }` que já existe) e `$group` por
  `id_solicitacao` com a contagem; só as quantidades voltam do banco. Solicitação sem orçamento não aparece
  no mapa e vale 0 — descartados: um pedido por vez com o `buscarPorIdSolicitacao` (1 + N consultas trazendo
  orçamentos inteiros), `countDocuments` por pedido (1 + N idas), `find` com `$in` contando em memória
  (documentos inteiros), `$lookup` no repositório de solicitação (acopla os dois agregados) e contador
  guardado no pedido (schema novo e escrita dupla) — rodada da abertura, Q1, 2026-12-04; design atualizado.
- **Lista vazia não consulta:** sem pedidos, o use-case não chama a contagem (1 consulta só) — proposta
  desta task.
- **Todos os status contam:** no pedido encerrado ou cancelado, a quantidade é a que ele recebeu — design,
  mesma decisão, e o desenho do Juno (cancelado com "2").
- **Sempre presente, inclusive `0`:** o use-case preenche todo pedido, então o campo sempre vem; no tipo do
  DTO ele é opcional (`qtdOrcamentos?: number`), como o design pede para campo novo — o desenho do Juno
  mostra o "0".
- **Tipo do retorno:** `SolicitacaoComQtdOrcamentos = Solicitacao & { qtdOrcamentos?: number }`, exportado
  do use-case, no padrão do `ContratoComWhatsapp`; o `SolicitacaoMapper.paraRespostaDTO` passa a aceitá-lo e
  copia o campo — padrão vigente.
- **O use-case recebe o `orcamentoRepository`** no construtor e o `container.ts` passa a injetá-lo, como já
  faz no `BuscarSolicitacaoPorIdUseCase` — padrão vigente.

### Em aberto

nada

### Passos

1. Rodar o `tsc`, os unitários e a integração e anotar no Andamento (base).
2. Repositório: `contarPorIdsSolicitacao` na interface (com JSDoc, como os outros métodos), na implementação
   do Mongo e no mock do `OrcamentoMother`; teste de integração.
3. Use-case: receber o `orcamentoRepository`, contar em lote e devolver `SolicitacaoComQtdOrcamentos[]`;
   testes no `.unit.spec.ts`.
4. HTTP: `SolicitacaoRespostaDTO` com `qtdOrcamentos?`, mapper copiando o campo; teste do controller com o
   campo na resposta.
5. `container.ts` injetando o repositório.
6. Swagger (`SolicitacaoResposta` com `qtdOrcamentos`, descrição de `GET /solicitacoes`) e
   `api/docs/Rotas.md`.
7. `tsc`, unitários, integração, mutação e a rota no Swagger com o banco de dev.

### Ler antes de começar

- `api/src/domain/use-cases/solicitacao/buscar-solicitacoes-cliente-logado/buscar-solicitacoes-cliente-logado.use-case.ts`
  e `.unit.spec.ts`
- `api/src/domain/use-cases/contrato/buscar-contrato-por-id/buscar-contrato-por-id.use-case.ts`
- `api/src/domain/repositories/orcamento.repository.ts`
- `api/src/infra/repositories/orcamento/orcamento-mongodb.repository.impl.ts` e
  `orcamento-mongodb.integration.spec.ts`
- `api/src/infra/repositories/prestador/prestador-mongodb.repository.impl.ts` (agregação)
- `api/src/test-helpers/orcamento.mother.ts`
- `api/src/http/mappers/solicitacao/solicitacao.mapper.ts` e `api/src/http/mappers/contrato/contrato.mapper.ts`
- `api/src/http/dto/solicitacao/solicitacao-resposta.dto.ts`
- `api/src/http/controllers/solicitacao/solicitacao.controller.unit.spec.ts`
- `api/src/http/docs/swagger.config.ts` e `api/src/http/routes/solicitacao/solicitacao.routes.ts`

### Arquivos previstos

- Alterados: `api/src/domain/repositories/orcamento.repository.ts`;
  `orcamento-mongodb.repository.impl.ts` e `orcamento-mongodb.integration.spec.ts`;
  `api/src/test-helpers/orcamento.mother.ts`; `buscar-solicitacoes-cliente-logado.use-case.ts` e
  `.unit.spec.ts`; `api/src/http/dto/solicitacao/solicitacao-resposta.dto.ts`;
  `api/src/http/mappers/solicitacao/solicitacao.mapper.ts`;
  `api/src/http/controllers/solicitacao/solicitacao.controller.unit.spec.ts`; `api/src/shared/container.ts`;
  `api/src/http/docs/swagger.config.ts`; `api/src/http/routes/solicitacao/solicitacao.routes.ts` (descrição
  do `GET /solicitacoes`); `api/docs/Rotas.md`; esta task.

### Não deve mudar

- Os campos que `GET /solicitacoes` já devolve, e as outras rotas de solicitação (`/disponiveis`, `/:id`,
  cadastro, atualização), que usam o mesmo mapper sem o campo novo.
- Os models e os índices; os métodos que o repositório de orçamentos já tem.
- O repositório de solicitação.
- O front.

Precisou alterar um arquivo fora dos previstos, uma dependência, um schema ou um contrato da API?
Pare e avise antes: isso é mudança de escopo e precisa ser aprovada (e registrada nesta task).

### Impacto

- **Contrato da API:** sim — `GET /solicitacoes` acrescenta `qtdOrcamentos` em cada item (Swagger e
  `Rotas.md`); compatível, só acrescenta campo.
- **Banco:** não — uma agregação de leitura nova, com o índice que já existe; nenhum campo ou índice muda.
- **Front:** não — o front passa a usar o campo na `10-meus-pedidos.md`.
- **Permissões e segurança:** não — a rota continua só com o cliente logado e só os pedidos dele.
- **Testes existentes que mudam de propósito:** sim — em `buscar-solicitacoes-cliente-logado.use-case.unit.spec.ts`,
  o construtor passa a receber o repositório de orçamentos (os dois testes de hoje ganham o mock; "deve
  retornar lista de solicitações do cliente" continua provando a lista); o `OrcamentoMother.criarRepositoryMock`
  ganha o método novo. Procurado por "BuscarSolicitacoesClienteLogadoUseCase", "paraListaRespostaDTO" e
  "IOrcamentoRepository" nos `.spec.ts`: o teste do controller compara com o próprio mapper e continua
  passando; só o `OrcamentoMongodbRepositoryImpl` implementa a interface.
- **Documentação:** sim — Swagger e `api/docs/Rotas.md`.

Teste que quebrar e não estiver no eixo de testes é regressão até prova em contrário.

## 3. Como validar o que foi feito

**Antes de começar:** rode as suítes abaixo e anote o resultado no Andamento.

| Critério | Teste que prova |
|---|---|
| CA-01 | `orcamento-mongodb.integration.spec.ts` — "deve contar os orçamentos de cada solicitação, de qualquer status (CA-01)" |
| CA-01 | `buscar-solicitacoes-cliente-logado.use-case.unit.spec.ts` — "deve informar a quantidade de orçamentos de cada pedido (CA-01)" |
| CA-01 | `buscar-solicitacoes-cliente-logado.use-case.unit.spec.ts` — "deve informar zero no pedido sem orçamentos (CA-01)" |
| CA-01 | `solicitacao.controller.unit.spec.ts` — "deve devolver a quantidade de orçamentos de cada pedido (CA-01)" |

Os valores esperados são escritos à mão (ex.: `qtdOrcamentos: 3`), nunca comparados com a saída do próprio
mapper. O teste de integração cria orçamentos de status diferentes em duas solicitações, mais uma
solicitação sem orçamento e uma de outra cliente fora da lista, e confere o mapa.

Comandos (Docker `node:22`, da raiz do projeto):

- `rtk docker run --rm -v "$PWD/api":/app -w /app node:22 npx tsc --noEmit`
- `rtk docker run --rm -v "$PWD/api":/app -w /app node:22 npm run test:unit`
- `rtk docker run --rm -v "$PWD/api":/app -w /app node:22 npm run test:integration -- --runInBand`
- **Mutação manual:** a agregação contar só os pendentes; o `$match` ignorar a lista de ids; o use-case
  devolver sempre `0`; o mapper não copiar o campo (4 mutantes; todos devem ser detectados).
- **Checagem manual:** `GET /solicitacoes` pelo Swagger (`contrataai-api-dev`, porta 3000) com um token de
  cliente; sem as contas de demo para o agente, fica para a revisão do Juno.

A task só está concluída com todos os comandos passando e a evidência registrada no fechamento.
"Terminei" sem evidência não conta: se uma checagem não pôde ser feita, diga qual e por quê.

## 4. Andamento

- 2026-12-04 — iniciar: aprovada pelo Juno; branch `feat/juno/fluxo-principal-da-demo-19` criada a partir da `main` no commit de base `67ca83e7`.
- 2026-12-04 — base de achados da governança (1):

```text
.agents/skills/spec/SKILL.md [AVISO] governanca.skill-pendente pendência: skill 'adr' citada, ainda não existe
```

- 2026-12-04 — o iniciar avisou "talvez spec" pelo critério 4 (contrato em mais de um recurso), por causa
  do eixo "Contrato da API: sim". Falso positivo: só `GET /solicitacoes` muda, e a task já é fatia da spec
  do fluxo principal; segue como task.
- 2026-12-04 — testes antes de começar (Docker `node:22`, cópia limpa do commit `67ca83e7` por
  `git archive`, com o `node_modules` de `api/`): `tsc --noEmit` sem erro; unitários 82 suítes / 458
  testes passando; integração 11 suítes / 111 testes passando. A primeira tentativa rodou na pasta `api/`
  enquanto eu já editava e foi descartada (misturava código novo).
- 2026-12-04 — implementação: `contarPorIdsSolicitacao` na interface, no Mongo (`$match` com `$in` de
  ObjectId + `$group`) e no mock; use-case com o repositório de orçamentos, sem contagem para lista vazia;
  DTO, mapper, `container.ts`, Swagger, descrição da rota e `Rotas.md`.
- 2026-12-04 — o `SolicitacaoMother` não aceita `id` e a contagem é por id: no unitário do use-case, um
  helper local cria a solicitação pelo `SolicitacaoFactory` com id, para não mexer no mother (fora dos
  arquivos previstos).
- 2026-12-04 — o notebook travou e foi desligado à força no meio da suíte final; ao retomar, as edições
  estavam intactas (diff com os 14 arquivos) e a base e a suíte final foram rodadas de novo, uma de cada vez.
- 2026-12-04 — testes no fim: `tsc --noEmit` sem erro; unitários 82 suítes / 461 testes; integração 11
  suítes / 112 testes; todos passando.
- 2026-12-04 — mutação manual (um mutante por vez, só a suíte afetada, arquivo restaurado depois):
  agregação contar só os pendentes → falha o teste de integração (CA-01); `$match` sem a lista de ids →
  falha o de integração (CA-01); use-case devolver sempre `0` → falham os 2 unitários do use-case (CA-01);
  mapper sem copiar o campo → falha o do controller (CA-01). 4 mutantes, 4 detectados.
- 2026-12-04 — checagem manual: subi o `contrataai-api-dev` (estava parado desde 02/12) e o Swagger mostra
  `qtdOrcamentos` no `SolicitacaoResposta` e na descrição de `GET /solicitacoes`. O Juno chamou `GET
  /solicitacoes` com a conta de cliente da demo: o pedido `…732` veio com `qtdOrcamentos: 1`, e
  `GET /solicitacoes/{id}/orcamentos` do mesmo pedido lista 1 orçamento (`pendente`).
- 2026-12-04 — achado fora do escopo: `PATCH /solicitacoes/{id}` some do Swagger por um erro de YAML na
  descrição (vem da `main`, `1d3f22ad`); anotado no estacionamento do Juno, não corrigido aqui.
- 2026-12-04 — encerrada: aprovada pelo Juno; governança sem erro novo (1 antigos).

## 5. Fechamento

- **O que foi feito:** `GET /solicitacoes` passa a devolver `qtdOrcamentos` em cada pedido (de qualquer
  status, 0 quando nenhum), contado em lote por `IOrcamentoRepository.contarPorIdsSolicitacao` (uma
  agregação `$match` + `$group`); sempre 2 consultas, ou 1 quando a cliente não tem pedidos. As outras rotas
  de solicitação usam o mesmo mapper e continuam sem o campo (fica `undefined` e não vai no JSON).
- **Arquivos alterados:** os 14 previstos e nenhum outro: `orcamento.repository.ts`,
  `orcamento-mongodb.repository.impl.ts`, `orcamento-mongodb.integration.spec.ts`, `orcamento.mother.ts`,
  `buscar-solicitacoes-cliente-logado.use-case.ts` e `.unit.spec.ts`, `solicitacao-resposta.dto.ts`,
  `solicitacao.mapper.ts`, `solicitacao.controller.unit.spec.ts`, `container.ts`, `swagger.config.ts`,
  `solicitacao.routes.ts`, `api/docs/Rotas.md` e esta task.
- **Decisões tomadas no caminho:** helper local com `SolicitacaoFactory` no unitário do use-case, porque o
  `SolicitacaoMother` não aceita `id` e ele está fora dos previstos; o teste de lista vazia passou a conferir
  também que a contagem não é chamada; o mapper deixou de importar `Solicitacao` (só usa o tipo novo, que o
  inclui).
- **Testes antes de começar:** `tsc` ok; unitários 82 suítes / 458 testes; integração 11 suítes / 111
  testes; todos passando (cópia limpa do `67ca83e7`).
- **Testes no fim:** `tsc` ok; unitários 82 suítes / 461 testes (+3); integração 11 suítes / 112 testes
  (+1); todos passando. Mutação manual: 4 mutantes, 4 detectados.
- **Evidência por critério:** CA-01 → "deve contar os orçamentos de cada solicitação, de qualquer status
  (CA-01)", "deve informar a quantidade de orçamentos de cada pedido (CA-01)", "deve informar zero no
  pedido sem orçamentos (CA-01)" e "deve devolver a quantidade de orçamentos de cada pedido (CA-01)"
  passando.
- **Checagens não feitas:** nenhuma. A chamada de `GET /solicitacoes` pelo Swagger com token de cliente foi
  feita pelo Juno (o agente não tem as contas de demo): `qtdOrcamentos: 1` no pedido com 1 orçamento.
- **Ficou para depois:** o card de "Meus pedidos" mostrar a quantidade (`10-meus-pedidos.md`); índices das
  coleções e o `PATCH /solicitacoes/{id}` fora do Swagger (erro de YAML anterior a esta task) seguem no
  estacionamento.
- **Commits entregues:**

  ```text
  feat(solicitacao): Adiciona a quantidade de orçamentos nos pedidos

  - GET /solicitacoes devolve qtdOrcamentos em cada pedido, de qualquer
    status e 0 quando nenhum;
  - a contagem sai em lote de uma agregação no repositório de
    orçamentos (contarPorIdsSolicitacao): sempre 2 consultas, ou 1 sem
    pedidos;
  - Swagger, descrição da rota e Rotas.md acompanham o campo novo.

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/19-quantidade-orcamentos-pedidos.md
  ```

  Arquivos:
  - `api/src/domain/repositories/orcamento.repository.ts`
  - `api/src/infra/repositories/orcamento/orcamento-mongodb.repository.impl.ts`
  - `api/src/infra/repositories/orcamento/orcamento-mongodb.integration.spec.ts`
  - `api/src/test-helpers/orcamento.mother.ts`
  - `api/src/domain/use-cases/solicitacao/buscar-solicitacoes-cliente-logado/buscar-solicitacoes-cliente-logado.use-case.ts`
  - `api/src/domain/use-cases/solicitacao/buscar-solicitacoes-cliente-logado/buscar-solicitacoes-cliente-logado.use-case.unit.spec.ts`
  - `api/src/http/dto/solicitacao/solicitacao-resposta.dto.ts`
  - `api/src/http/mappers/solicitacao/solicitacao.mapper.ts`
  - `api/src/http/controllers/solicitacao/solicitacao.controller.unit.spec.ts`
  - `api/src/shared/container.ts`
  - `api/src/http/docs/swagger.config.ts`
  - `api/src/http/routes/solicitacao/solicitacao.routes.ts`
  - `api/docs/Rotas.md`

  ```text
  docs(solicitacao): Fecha a task da quantidade de orçamentos nos pedidos

  - fechamento da task 19 com os testes de antes e depois e a mutação
    manual (4 mutantes, 4 detectados).

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/19-quantidade-orcamentos-pedidos.md
  ```

  Arquivos:
  - `.agents/docs/specs/2026-12-01-fluxo-principal-da-demo/tasks/19-quantidade-orcamentos-pedidos.md`
