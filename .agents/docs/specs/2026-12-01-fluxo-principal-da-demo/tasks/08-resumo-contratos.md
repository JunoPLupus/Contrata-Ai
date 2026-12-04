# Task: API: resumo nos contratos

- **Status:** `aberta`
- **Criado em:** 2026-12-04
- **Atualizado em:** 2026-12-04 — criação
- **Tipo:** `feat`
- **Alcance:** `só API`
- **Modo:** `agente implementa, Juno revisa`
- **Spec:** [spec.md](../spec.md) · [design.md](../design.md)
- **Bloqueada por:** nenhuma
- **Branch:** `feat/juno/fluxo-principal-da-demo-08`

## 1. Contexto e critérios

### Problema

`GET /contratos` e `GET /contratos/:id` devolvem só ids (`idSolicitacao`, `idOrcamento`, `idCliente`,
`idPrestador`). O card de "Meus contratos" (`14-meus-contratos.md`) e o detalhe (`13-detalhe-contrato.md`)
precisam da descrição do pedido, do nome da outra parte e do valor. Sem a API, o front faria várias chamadas
por card, e algumas nem são abertas para o outro lado (o prestador não lê o usuário da cliente).

### Objetivo

Cada contrato de `GET /contratos` e de `GET /contratos/:id` passa a trazer o resumo: `descricaoSolicitacao`
(descrição do pedido), `valorEstimado` (do orçamento aceito), `nomeCliente` e `nomePrestador`. São campos
opcionais e só acrescentados, montados no use-case com busca um por item. O campo que não puder ser
resolvido (pedido, orçamento, prestador ou usuário que não existe mais) fica ausente, e os outros vêm
normalmente. O `whatsappPrestador` do detalhe continua com a regra de hoje.

### Referências

- Spec: CA-11 ("cada contrato mostra a descrição do pedido, o nome da outra parte e o valor"); decisão
  fechada "A lista de contratos mostra um resumo (…), com a API passando a informá-lo".
- Design: decisões "Nomes na API buscados um por item" e "Campos novos nas respostas da API são opcionais e
  só acrescentados"; linhas de `BuscarContratosDoUsuarioUseCase`, `BuscarContratoPorIdUseCase`,
  `GET /contratos` e `GET /contratos/:id` nas tabelas; risco "Prestador ou usuário apagado".
- `api/src/domain/use-cases/contrato/buscar-contrato-por-id/buscar-contrato-por-id.use-case.ts` (busca
  prestador → usuário e tipo `ContratoComWhatsapp`).
- `api/src/domain/use-cases/avaliacao/resumo-avaliacoes.ts` (código compartilhado por dois use-cases do
  mesmo agregado).
- `07-nome-prestador-orcamentos.md` (mesma forma: tipo exportado do use-case, mapper que aceita o tipo
  novo, buscas em paralelo, Swagger e `Rotas.md`).

### Critérios de aceite

CA-11 (só a parte do resumo de cada contrato: a API passa a informá-lo; as abas e o card são da
`14-meus-contratos.md`). O detalhe ganha o mesmo resumo, que a `13-detalhe-contrato.md` usa.

## 2. O que fazer nesta tarefa

### Fica fora

- As telas "Meus contratos" e detalhe do contrato: `14-meus-contratos.md` e `13-detalhe-contrato.md`.
- Escolher a "outra parte" na API: a API manda os dois nomes e o front mostra o que não é o perfil ativo
  (design: perfil ativo = área da rota).
- Filtro `?papel=` em `GET /contratos` e o aceite devolver o contrato: estacionados (design).
- Resumo nas outras rotas de contrato (atualizar, status, concluir, cancelar, relatar problema): usam o mesmo
  mapper e ficam sem os campos.
- Busca em lote e nome próprio do prestador: estacionados (design).
- Mudar a regra do `whatsappPrestador` (só com `whatsappLiberado === true`).

### Decisões

- **Campos e origem:** `descricaoSolicitacao` ← `solicitacao.descricao` (`solicitacaoRepository.buscarPorId(idSolicitacao)`);
  `valorEstimado` ← `orcamento.valorEstimado` (`orcamentoRepository.buscarPorId(idOrcamento)`); `nomeCliente`
  ← `usuario.nome` (`usuarioRepository.buscarPorId(idCliente)`); `nomePrestador` ← `prestador` →
  `usuario.nome`, como na `07-nome-prestador-orcamentos.md` — design (tabela do domínio).
- **Os dois nomes sempre:** a API não sabe qual perfil está ativo; o front escolhe a outra parte — design
  (perfil ativo = área da rota).
- **Cada campo independente:** o que não resolver fica ausente sem derrubar os outros nem dar erro —
  design, risco "Prestador ou usuário apagado".
- **Buscas em paralelo:** `Promise.all` entre os contratos e, dentro de cada contrato, entre as quatro
  buscas independentes (pedido, orçamento, cliente, prestador → usuário) — segue a Q1 da
  `07-nome-prestador-orcamentos.md` (mesma quantidade de consultas, resposta mais rápida).
- **Tipo do retorno:** um tipo `Contrato & { descricaoSolicitacao?, valorEstimado?, nomeCliente?, nomePrestador? }`
  exportado do domínio; o do detalhe acrescenta o `whatsappPrestador?` de hoje. O `ContratoMapper` passa a
  aceitar o tipo e copia os campos; as outras rotas ficam sem eles (`undefined` não vai no JSON) — padrão
  vigente, como na 07 e na 19.
- **WhatsApp do detalhe igual a hoje:** só com `whatsappLiberado`, pela mesma busca prestador → usuário de
  hoje, sem reaproveitar a do resumo (são 2 consultas a mais num contrato só, e a regra fica intocada) —
  proposta desta task.
- **Montagem do resumo numa função compartilhada** em `api/src/domain/use-cases/contrato/`, que recebe o
  contrato e os repositórios como parâmetro, no padrão do `resumo-avaliacoes.ts`; cada use-case recebe os
  repositórios no construtor e chama a função; os testes continuam nos use-cases, com mocks — descartadas:
  classe injetada pelo container (padrão novo no projeto) e repetir nos dois use-cases (a regra escrita duas
  vezes diverge) — rodada da abertura, Q1, 2026-12-04.
- **Busca um por item, com 5 consultas por contrato:** a decisão do design vale também para o resumo (1 ou
  2 + 5N consultas na lista). Com menos de 10 contratos por conta, mesmo no seed ampliado, as buscas por
  `_id` em paralelo ficam perto de duas idas ao banco; completar respostas continua com um padrão só (07 e
  08 iguais) — descartada: busca em lote (`buscarPorIds` em 4 repositórios, design atualizado e a 07 refeita
  para não dividir o padrão); fica para depois, se sobrar tempo — rodada da abertura, Q2, 2026-12-04.

### Em aberto

nada

### Passos

1. Rodar o `tsc` e os unitários e anotar no Andamento (base).
2. Função compartilhada que monta o resumo de um contrato (buscas um por item, em paralelo), com os
   repositórios de solicitação, orçamento, prestador e usuário.
3. `BuscarContratosDoUsuarioUseCase`: receber os repositórios e devolver cada contrato com o resumo; testes
   no `.unit.spec.ts` (resumo completo; cada fonte ausente deixa só o seu campo ausente) e os 3 testes de
   hoje com os mocks novos.
4. `BuscarContratoPorIdUseCase`: acrescentar o resumo ao contrato, mantendo o `whatsappPrestador`; testes
   (resumo presente com e sem WhatsApp liberado) e os 6 de hoje com os mocks novos.
5. HTTP: `ContratoRespostaDTO` com os 4 campos opcionais, mapper copiando; testes do controller com os
   campos na resposta, valores escritos à mão.
6. `container.ts` injetando os repositórios.
7. Swagger (`ContratoResposta` com os 4 campos, dizendo que só vêm em `GET /contratos` e
   `GET /contratos/{id}`; descrição das duas rotas) e `api/docs/Rotas.md`.
8. `tsc`, unitários, mutação e as duas rotas no Swagger com o banco de dev.

### Ler antes de começar

- `api/src/domain/use-cases/contrato/buscar-contratos-do-usuario/buscar-contratos-do-usuario.use-case.ts`
  e `buscar-contratos-do-usuario.use-case.unit.spec.ts`
- `api/src/domain/use-cases/contrato/buscar-contrato-por-id/buscar-contrato-por-id.use-case.ts` e
  `buscar-contrato-por-id.use-case.unit.spec.ts`
- `api/src/domain/use-cases/orcamento/buscar-orcamentos-da-solicitacao/buscar-orcamentos-da-solicitacao.use-case.ts`
  (o que a 07 entregou: nome em paralelo, campo ausente)
- `api/src/domain/use-cases/avaliacao/resumo-avaliacoes.ts`
- `api/src/http/mappers/contrato/contrato.mapper.ts` e `api/src/http/dto/contrato/contrato-resposta.dto.ts`
- `api/src/http/controllers/contrato/contrato.controller.ts` e `contrato.controller.unit.spec.ts`
- `api/src/test-helpers/contrato.mother.ts`, `solicitacao.mother.ts`, `orcamento.mother.ts`,
  `prestador.mother.ts` e `usuario.mother.ts`
- `api/src/shared/container.ts`
- `api/src/http/docs/swagger.config.ts` e `api/src/http/routes/contrato/contrato.routes.ts`
- `api/docs/Rotas.md`

### Arquivos previstos

- Alterados: `buscar-contratos-do-usuario.use-case.ts` e `.unit.spec.ts`; `buscar-contrato-por-id.use-case.ts`
  e `.unit.spec.ts`; `api/src/http/dto/contrato/contrato-resposta.dto.ts`;
  `api/src/http/mappers/contrato/contrato.mapper.ts`; `api/src/http/controllers/contrato/contrato.controller.unit.spec.ts`;
  `api/src/shared/container.ts`; `api/src/http/docs/swagger.config.ts`;
  `api/src/http/routes/contrato/contrato.routes.ts` (descrição de `GET /contratos` e `GET /contratos/{id}`);
  `api/docs/Rotas.md`; esta task.
- Criados: um arquivo em `api/src/domain/use-cases/contrato/` com a função do resumo, nome definido na
  implementação, no padrão do `resumo-avaliacoes.ts` (Q1).

### Não deve mudar

- Os campos que `GET /contratos` e `GET /contratos/:id` já devolvem, as checagens de acesso (404 sem
  contrato, 403 para quem não é parte) e a unificação sem duplicatas da lista.
- A regra do `whatsappPrestador` (só com `whatsappLiberado === true`).
- As outras rotas de contrato, que usam o mesmo mapper sem os campos novos.
- Os repositórios (interfaces e implementações), os models e os índices.
- O `contrato.controller.ts` (já passa o retorno ao mapper).
- O front.

Precisou alterar um arquivo fora dos previstos, uma dependência, um schema ou um contrato da API?
Pare e avise antes: isso é mudança de escopo e precisa ser aprovada (e registrada nesta task).

### Impacto

- **Contrato da API:** sim — `GET /contratos` e `GET /contratos/:id` acrescentam `descricaoSolicitacao`,
  `valorEstimado`, `nomeCliente` e `nomePrestador` (Swagger e `Rotas.md`); compatível, só acrescenta campos
  opcionais do mesmo recurso.
- **Banco:** não — só leituras por id que já existem (`findById`); nenhum campo ou índice muda.
- **Front:** não — o front passa a usar os campos na `13-detalhe-contrato.md` e na `14-meus-contratos.md`.
- **Permissões e segurança:** não — as rotas continuam só para as partes do contrato; o resumo só mostra a
  cada parte dados do próprio contrato (descrição, valor e os nomes das duas partes), e o WhatsApp segue
  liberado só pela regra de hoje.
- **Testes existentes que mudam de propósito:** sim — em `buscar-contratos-do-usuario.use-case.unit.spec.ts`
  (3 testes) e `buscar-contrato-por-id.use-case.unit.spec.ts` (6 testes), o construtor passa a receber os
  repositórios novos e os testes ganham os mocks, sem mudar o que provam. Procurado por
  "BuscarContratosDoUsuarioUseCase", "BuscarContratoPorIdUseCase", "ContratoMapper" e "ContratoComWhatsapp"
  nos `.spec.ts`: os testes do controller comparam com o próprio mapper (ou só o status) e continuam
  passando; os novos usam valores escritos à mão.
- **Documentação:** sim — Swagger, descrição das duas rotas e `api/docs/Rotas.md`.

Teste que quebrar e não estiver no eixo de testes é regressão até prova em contrário.

## 3. Como validar o que foi feito

**Antes de começar:** rode as suítes abaixo e anote o resultado no Andamento.

| Critério | Teste que prova |
|---|---|
| CA-11 | `buscar-contratos-do-usuario.use-case.unit.spec.ts` — "deve trazer o resumo de cada contrato (CA-11)" |
| CA-11 | `buscar-contratos-do-usuario.use-case.unit.spec.ts` — "deve deixar ausente só o campo cuja origem não existe (CA-11)" |
| CA-11 | `buscar-contrato-por-id.use-case.unit.spec.ts` — "deve trazer o resumo no detalhe do contrato (CA-11)" |
| CA-11 | `contrato.controller.unit.spec.ts` — "deve devolver o resumo de cada contrato (CA-11)" |

Os valores esperados são escritos à mão (ex.: `nomeCliente: 'Mariana Alves'`, `valorEstimado: 1800`), nunca
comparados com a saída do próprio mapper. O teste do resumo usa dois contratos com pedidos, orçamentos e
partes diferentes, para provar que cada um recebe o seu. O de ausência cobre, um de cada vez, pedido,
orçamento, usuário da cliente, prestador e usuário do prestador ausentes (`it.each` ou um caso por fonte),
conferindo que os outros campos vêm.

Comandos (Docker `node:22`, da raiz do projeto):

- `rtk docker run --rm -v "$PWD/api":/app -w /app node:22 npx tsc --noEmit`
- `rtk docker run --rm -v "$PWD/api":/app -w /app node:22 npm run test:unit`
- Integração: não muda nenhum repositório; roda só se o `tsc` ou os unitários acusarem algo fora do previsto.
- **Mutação manual:** `nomeCliente` buscado pelo `idPrestador`; `valorEstimado` do primeiro contrato para
  todos; pedido ausente derrubar o resumo inteiro (em vez de só a descrição); o detalhe não montar o resumo;
  o mapper não copiar um dos campos (5 mutantes; todos devem ser detectados).
- **Checagem manual:** `GET /contratos` e `GET /contratos/{id}` pelo Swagger (`contrataai-api-dev`, porta
  3000, reiniciado depois das mudanças) com as contas de cliente e de prestador da demo; sem as contas para
  o agente, fica para a revisão do Juno. Hoje o seed não tem contrato (a `09-seed-contrato-concluido.md`
  cria um): sem ele, a checagem precisa de um aceite feito pelo Swagger no banco de dev.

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
