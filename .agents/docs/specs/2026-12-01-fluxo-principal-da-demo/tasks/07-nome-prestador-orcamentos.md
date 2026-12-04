# Task: API: nome do prestador nos orçamentos do pedido

- **Status:** `concluída`
- **Criado em:** 2026-12-04
- **Atualizado em:** 2026-12-04 — concluída (aprovada pelo Juno)
- **Tipo:** `feat`
- **Alcance:** `só API`
- **Modo:** `agente implementa, Juno revisa`
- **Spec:** [spec.md](../spec.md) · [design.md](../design.md)
- **Bloqueada por:** nenhuma
- **Branch:** `feat/juno/fluxo-principal-da-demo-07`

## 1. Contexto e critérios

### Problema

`GET /solicitacoes/:id/orcamentos` devolve cada orçamento só com o `idPrestador`. A tela do pedido
(`11-tela-do-pedido.md`) precisa mostrar o nome de quem mandou o orçamento, e o front só o teria com duas
chamadas a mais por orçamento (prestador e usuário), que nem são abertas para a cliente.

### Objetivo

Cada orçamento de `GET /solicitacoes/:id/orcamentos` passa a trazer `nomePrestador`: o nome do usuário dono
do prestador, buscado um por item (orçamento → prestador → usuário) no use-case. Se o prestador ou o usuário
não existir mais, o orçamento vem sem o campo e o resto igual. Os campos que a rota já devolve não mudam.

### Referências

- Spec: CA-03 ("vê cada orçamento com o nome do prestador, o valor, o prazo e a descrição").
- Design: decisões "Nomes na API buscados um por item" e "Campos novos nas respostas da API são opcionais e
  só acrescentados"; linhas de `BuscarOrcamentosDaSolicitacaoUseCase` e de `GET /solicitacoes/:id/orcamentos`
  nas tabelas; risco "Prestador ou usuário apagado".
- `api/src/domain/use-cases/contrato/buscar-contrato-por-id/buscar-contrato-por-id.use-case.ts` (modelo da
  busca prestador → usuário e do tipo `Entidade & { … }`) e `api/src/http/mappers/contrato/contrato.mapper.ts`
  (modelo do campo extra no mapper).
- `19-quantidade-orcamentos-pedidos.md` (task de API parecida: tipo exportado do use-case, mapper que aceita
  o tipo novo, Swagger e `Rotas.md`).

### Critérios de aceite

CA-03 (só a parte do nome do prestador em cada orçamento: a API passa a informá-lo; a tela é da
`11-tela-do-pedido.md`).

## 2. O que fazer nesta tarefa

### Fica fora

- A tela do pedido mostrar o nome: `11-tela-do-pedido.md`.
- `nomePrestador` nas outras rotas de orçamento (`GET /orcamentos`, `GET /orcamentos/:id`, cadastro,
  atualização, aceite): a spec só pede na lista do pedido.
- Resumo nos contratos (nomes de cliente e prestador): `08-resumo-contratos.md`.
- Busca de nomes em lote (métodos novos nos repositórios de prestador e usuário) e nome próprio do
  prestador: estacionados (design).
- Esconder o nome de prestador ou usuário inativo: os `buscarPorId` de hoje não filtram `ativo`, e a spec
  não trata inativos; o nome aparece como está no cadastro.
- Mudar quais status a rota devolve (continua `pendente` e `aceito`).

### Decisões

- **Um por item:** para cada orçamento devolvido, `prestadorRepository.buscarPorId(idPrestador)` e depois
  `usuarioRepository.buscarPorId(prestador.idCliente)`, como no `BuscarContratoPorIdUseCase` — descartada:
  busca em lote (métodos novos em dois repositórios; estacionada) — design, conversa de 2026-12-01. A
  contagem em lote da `19-quantidade-orcamentos-pedidos.md` não reabre esta decisão: lá o 1 + N trazia
  orçamentos inteiros só para contar; aqui os nomes são o que se quer, e cada pedido tem poucos orçamentos
  (um por prestador, pelo índice único `{ id_solicitacao, id_prestador }`).
- **Só os orçamentos devolvidos:** os nomes são buscados depois do filtro de status (`pendente` e `aceito`);
  sem orçamentos, nenhuma busca de nome — proposta desta task.
- **Ausente quando não resolve:** prestador ou usuário não encontrado → o orçamento vem sem `nomePrestador`
  (sem erro) — design, risco "Prestador ou usuário apagado".
- **Tipo do retorno:** `OrcamentoComNomePrestador = Orcamento & { nomePrestador?: string }`, exportado do
  use-case, no padrão do `ContratoComWhatsapp`; o `OrcamentoMapper.paraRespostaDTO` passa a aceitá-lo e
  copia o campo; as outras rotas de orçamento usam o mesmo mapper e ficam sem o campo (`undefined` não vai no
  JSON), como na 19 — padrão vigente.
- **O use-case recebe o `prestadorRepository` e o `usuarioRepository`** no construtor e o `container.ts`
  passa a injetá-los (já existem lá), como no `BuscarContratoPorIdUseCase` — padrão vigente.
- **Buscas em paralelo:** `Promise.all` sobre os orçamentos, com a cadeia prestador → usuário sequencial
  dentro de cada item; mesma quantidade de consultas, resposta mais rápida e a ordem da lista preservada —
  descartada: `for…of` sequencial (o tempo cresce com o número de orçamentos) — rodada da abertura, Q1,
  2026-12-04.
- **Corrigir os textos de "só pendente":** o `@returns` do JSDoc do use-case e a linha de
  `GET '/solicitacoes/{idSolicitacao}/orcamentos'` no `Rotas.md` passam a dizer `pendente` e `aceito`, como o
  código já faz — descartada: deixar e estacionar (doc errada ao lado do campo novo) — rodada da abertura,
  Q2, 2026-12-04.

### Em aberto

nada

### Passos

1. Rodar o `tsc` e os unitários e anotar no Andamento (base).
2. Use-case: receber os dois repositórios, buscar em paralelo (`Promise.all`) o nome de cada orçamento
   devolvido e devolver `OrcamentoComNomePrestador[]`; corrigir o `@returns` do JSDoc (`pendente` e
   `aceito`); testes no `.unit.spec.ts` (nome presente; prestador ausente; usuário ausente) e os 4 testes
   de hoje com os mocks novos.
3. HTTP: `OrcamentoRespostaDTO` com `nomePrestador?`, mapper copiando o campo; teste do controller com o
   campo na resposta, valor escrito à mão.
4. `container.ts` injetando os repositórios.
5. Swagger (`OrcamentoResposta` com `nomePrestador`, dizendo que só vem em `GET /solicitacoes/{id}/orcamentos`;
   descrição da rota) e `api/docs/Rotas.md` (campo novo e `pendente` e `aceito` no lugar de só `pendente`).
6. `tsc`, unitários, mutação e a rota no Swagger com o banco de dev.

### Ler antes de começar

- `api/src/domain/use-cases/orcamento/buscar-orcamentos-da-solicitacao/buscar-orcamentos-da-solicitacao.use-case.ts`
  e `buscar-orcamentos-da-solicitacao.use-case.unit.spec.ts`
- `api/src/domain/use-cases/contrato/buscar-contrato-por-id/buscar-contrato-por-id.use-case.ts` e
  `buscar-contrato-por-id.use-case.unit.spec.ts` (mocks de prestador e usuário)
- `api/src/http/mappers/orcamento/orcamento.mapper.ts` e `api/src/http/mappers/contrato/contrato.mapper.ts`
- `api/src/http/dto/orcamento/orcamento-resposta.dto.ts`
- `api/src/http/controllers/orcamento/orcamento.controller.ts` e `orcamento.controller.unit.spec.ts`
- `api/src/test-helpers/prestador.mother.ts` e `api/src/test-helpers/usuario.mother.ts`
- `api/src/shared/container.ts`
- `api/src/http/docs/swagger.config.ts` e `api/src/http/routes/solicitacao/solicitacao.routes.ts`
- `api/docs/Rotas.md`

### Arquivos previstos

- Alterados: `buscar-orcamentos-da-solicitacao.use-case.ts` e `.unit.spec.ts`;
  `api/src/http/dto/orcamento/orcamento-resposta.dto.ts`; `api/src/http/mappers/orcamento/orcamento.mapper.ts`;
  `api/src/http/controllers/orcamento/orcamento.controller.unit.spec.ts`; `api/src/shared/container.ts`;
  `api/src/http/docs/swagger.config.ts`; `api/src/http/routes/solicitacao/solicitacao.routes.ts` (descrição
  do `GET /solicitacoes/{id}/orcamentos`); `api/docs/Rotas.md`; esta task.
- Nenhum criado.

### Não deve mudar

- Os campos que `GET /solicitacoes/:id/orcamentos` já devolve, os status que ela filtra e as checagens de
  acesso (404 sem solicitação, 403 para quem não é o dono).
- As outras rotas de orçamento, que usam o mesmo mapper sem o campo novo.
- Os repositórios (interfaces e implementações), os models e os índices.
- O `orcamento.controller.ts` (o controller já passa a lista ao mapper).
- O front.

Precisou alterar um arquivo fora dos previstos, uma dependência, um schema ou um contrato da API?
Pare e avise antes: isso é mudança de escopo e precisa ser aprovada (e registrada nesta task).

### Impacto

- **Contrato da API:** sim — `GET /solicitacoes/:id/orcamentos` acrescenta `nomePrestador` em cada item
  (Swagger e `Rotas.md`); compatível, só acrescenta campo opcional.
- **Banco:** não — só leituras por id que já existem (`findById`); nenhum campo ou índice muda.
- **Front:** não — o front passa a usar o campo na `11-tela-do-pedido.md`.
- **Permissões e segurança:** não — a rota continua restrita ao dono da solicitação, e o nome do prestador
  não é dado sensível (o WhatsApp continua só no contrato).
- **Testes existentes que mudam de propósito:** sim — em `buscar-orcamentos-da-solicitacao.use-case.unit.spec.ts`,
  o construtor passa a receber os repositórios de prestador e usuário (os 4 testes de hoje ganham os mocks;
  "deve retornar orçamentos pendentes e aceitos da solicitação" continua provando o filtro). Procurado por
  "BuscarOrcamentosDaSolicitacaoUseCase" e "OrcamentoMapper" nos `.spec.ts`: o teste do controller
  ("deve retornar 200 com lista de OrcamentoRespostaDTO…") compara com o próprio mapper e continua passando;
  o novo, do campo, usa valor escrito à mão. Os `OrcamentoMapper` do `orcamento-mongodb.integration.spec.ts`
  são o mapper da infra, outro arquivo.
- **Documentação:** sim — Swagger, descrição da rota e `api/docs/Rotas.md`.

Teste que quebrar e não estiver no eixo de testes é regressão até prova em contrário.

## 3. Como validar o que foi feito

**Antes de começar:** rode as suítes abaixo e anote o resultado no Andamento.

| Critério | Teste que prova |
|---|---|
| CA-03 | `buscar-orcamentos-da-solicitacao.use-case.unit.spec.ts` — "deve informar o nome do prestador de cada orçamento (CA-03)" |
| CA-03 | `buscar-orcamentos-da-solicitacao.use-case.unit.spec.ts` — "deve devolver o orçamento sem o nome quando o prestador não existir (CA-03)" |
| CA-03 | `buscar-orcamentos-da-solicitacao.use-case.unit.spec.ts` — "deve devolver o orçamento sem o nome quando o usuário do prestador não existir (CA-03)" |
| CA-03 | `orcamento.controller.unit.spec.ts` — "deve devolver o nome do prestador de cada orçamento (CA-03)" |

Os valores esperados são escritos à mão (ex.: `nomePrestador: 'Maria Eletricista'`), nunca comparados com a
saída do próprio mapper. O teste do nome usa dois orçamentos de prestadores diferentes, com nomes diferentes,
para provar que cada um recebe o seu.

Comandos (Docker `node:22`, da raiz do projeto):

- `rtk docker run --rm -v "$PWD/api":/app -w /app node:22 npx tsc --noEmit`
- `rtk docker run --rm -v "$PWD/api":/app -w /app node:22 npm run test:unit`
- Integração: não muda nenhum repositório; roda só se o `tsc` ou os unitários acusarem algo fora do previsto.
- **Mutação manual:** buscar o usuário pelo `idPrestador` em vez do `prestador.idCliente`; dar a todos os
  orçamentos o nome do primeiro; lançar erro (em vez de seguir sem o nome) quando o prestador não existe;
  o mapper não copiar o campo (4 mutantes; todos devem ser detectados).
- **Checagem manual:** `GET /solicitacoes/{id}/orcamentos` pelo Swagger (`contrataai-api-dev`, porta 3000)
  com a conta de cliente da demo; sem as contas de demo para o agente, fica para a revisão do Juno.

A task só está concluída com todos os comandos passando e a evidência registrada no fechamento.
"Terminei" sem evidência não conta: se uma checagem não pôde ser feita, diga qual e por quê.

## 4. Andamento

- 2026-12-04 — iniciar: aprovada pelo Juno; branch `feat/juno/fluxo-principal-da-demo-07` criada a partir da `main` no commit de base `f28217c5`.
- 2026-12-04 — base de achados da governança (1):

```text
.agents/skills/spec/SKILL.md [AVISO] governanca.skill-pendente pendência: skill 'adr' citada, ainda não existe
```

- 2026-12-04 — o iniciar avisou "talvez spec" pelo critério 4 (contrato em mais de um recurso), por causa
  do eixo "Contrato da API: sim". Falso positivo, já dito na abertura: só `GET /solicitacoes/:id/orcamentos`
  muda; segue como task.
- 2026-12-04 — testes antes de começar (Docker `node:22`, pasta `api/` limpa no `f28217c5`, antes de qualquer
  edição): `tsc --noEmit` sem erro; unitários 82 suítes / 461 testes passando.
- 2026-12-04 — implementação: use-case com os repositórios de prestador e usuário, nomes em `Promise.all`
  (prestador → usuário dentro de cada item) e JSDoc corrigido; DTO e mapper com `nomePrestador`;
  `container.ts`; Swagger, descrição da rota e `Rotas.md` (`pendente` e `aceito`).
- 2026-12-04 — testes no fim: `tsc --noEmit` sem erro; unitários 82 suítes / 465 testes (+4), todos
  passando. Integração não rodada: nenhum repositório mudou (seção 3).
- 2026-12-04 — mutação manual (um mutante por vez, só as suítes do use-case e do controller, arquivos
  restaurados e conferidos com `cmp`): usuário buscado pelo `idPrestador` → 2 falhas; nome do primeiro para
  todos → 1 falha ("deve informar o nome do prestador de cada orçamento (CA-03)"); erro quando o prestador
  não existe → 2 falhas; mapper sem copiar o campo → 1 falha (controller, CA-03). 4 mutantes, 4 detectados;
  suítes de novo verdes depois (14 testes).
- 2026-12-04 — checagem manual: com o `contrataai-api-dev` reiniciado, o Juno chamou
  `GET /solicitacoes/{id}/orcamentos` pelo Swagger com a conta de cliente da demo, no pedido `…732`: veio
  200 com o orçamento `…733` (`pendente`) e `"nomePrestador": "Carlos Pereira"`.
- 2026-12-04 — encerrada: aprovada pelo Juno; governança sem erro novo (1 antigos).

## 5. Fechamento

- **O que foi feito:** `GET /solicitacoes/:id/orcamentos` passa a devolver `nomePrestador` em cada orçamento
  (pendente ou aceito), buscado um por item no use-case (orçamento → prestador → usuário), em paralelo entre
  os orçamentos; sem prestador ou sem usuário, o orçamento vem sem o campo. As outras rotas de orçamento usam
  o mesmo mapper e continuam sem o campo (`undefined` não vai no JSON). JSDoc do use-case e `Rotas.md`
  deixam de dizer "só pendente" (Q2).
- **Arquivos alterados:** os 10 previstos e nenhum outro: `buscar-orcamentos-da-solicitacao.use-case.ts` e
  `.unit.spec.ts`, `orcamento-resposta.dto.ts`, `orcamento.mapper.ts` (HTTP), `orcamento.controller.unit.spec.ts`,
  `container.ts`, `swagger.config.ts`, `solicitacao.routes.ts`, `api/docs/Rotas.md` e esta task.
- **Decisões tomadas no caminho:** o mapper deixou de importar `Orcamento` (só usa o tipo novo, que o
  inclui), como o da 19; o teste do controller confere o corpo da resposta com valores escritos à mão em vez
  de comparar com o próprio mapper; nos testes de "sem nome", `valorEstimado` diferente do padrão da mother
  (480.5) para provar que o resto do orçamento segue igual.
- **Testes antes de começar:** `tsc` ok; unitários 82 suítes / 461 testes; todos passando.
- **Testes no fim:** `tsc` ok; unitários 82 suítes / 465 testes (+4); todos passando. Integração não rodada
  (nenhum repositório mudou). Mutação manual: 4 mutantes, 4 detectados.
- **Evidência por critério:** CA-03 → "deve informar o nome do prestador de cada orçamento (CA-03)", "deve
  devolver o orçamento sem o nome quando o prestador não existir (CA-03)", "deve devolver o orçamento sem o
  nome quando o usuário do prestador não existir (CA-03)" e "deve devolver o nome do prestador de cada
  orçamento (CA-03)" passando.
- **Checagens não feitas:** integração, não rodada por não haver mudança em repositório. A chamada de
  `GET /solicitacoes/{id}/orcamentos` pelo Swagger com a conta de cliente foi feita pelo Juno (o agente não
  tem as contas de demo): `nomePrestador: "Carlos Pereira"` no orçamento pendente do pedido `…732`.
- **Ficou para depois:** a tela do pedido mostrar o nome (`11-tela-do-pedido.md`); busca de nomes em lote e
  nome próprio do prestador seguem no estacionamento.
- **Commits entregues:**

  ```text
  feat(orcamento): Adiciona o nome do prestador nos orçamentos do pedido

  - GET /solicitacoes/:id/orcamentos devolve nomePrestador em cada
    orçamento, buscado um por item no use-case (prestador e usuário);
  - sem prestador ou sem usuário, o orçamento vem sem o nome;
  - Swagger, descrição da rota e Rotas.md acompanham o campo novo e
    passam a dizer que a rota devolve os pendentes e os aceitos.

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/07-nome-prestador-orcamentos.md
  ```

  Arquivos:
  - `api/src/domain/use-cases/orcamento/buscar-orcamentos-da-solicitacao/buscar-orcamentos-da-solicitacao.use-case.ts`
  - `api/src/domain/use-cases/orcamento/buscar-orcamentos-da-solicitacao/buscar-orcamentos-da-solicitacao.use-case.unit.spec.ts`
  - `api/src/http/dto/orcamento/orcamento-resposta.dto.ts`
  - `api/src/http/mappers/orcamento/orcamento.mapper.ts`
  - `api/src/http/controllers/orcamento/orcamento.controller.unit.spec.ts`
  - `api/src/shared/container.ts`
  - `api/src/http/docs/swagger.config.ts`
  - `api/src/http/routes/solicitacao/solicitacao.routes.ts`
  - `api/docs/Rotas.md`

  ```text
  docs(orcamento): Fecha a task do nome do prestador nos orçamentos

  - fechamento da task 07 com os testes de antes e depois e a mutação
    manual (4 mutantes, 4 detectados).

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/07-nome-prestador-orcamentos.md
  ```

  Arquivos:
  - `.agents/docs/specs/2026-12-01-fluxo-principal-da-demo/tasks/07-nome-prestador-orcamentos.md`
