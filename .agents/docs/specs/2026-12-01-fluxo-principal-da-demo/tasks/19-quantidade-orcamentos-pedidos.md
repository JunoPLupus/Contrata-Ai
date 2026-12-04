# Task: API: quantidade de orçamentos nos pedidos da cliente

- **Status:** `aberta`
- **Criado em:** 2026-12-04
- **Atualizado em:** 2026-12-04 — contagem em lote por agregação (decisão da abertura)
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
