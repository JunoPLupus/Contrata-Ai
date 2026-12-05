# Task: API: WhatsApp obrigatório

- **Status:** `concluída`
- **Criado em:** 2026-12-05
- **Atualizado em:** 2026-12-05 — concluída (aprovada pelo Juno)
- **Tipo:** `feat`
- **Alcance:** `só API`
- **Modo:** `agente implementa, Juno revisa`
- **Spec:** [spec.md](../spec.md) · [design.md](../design.md)
- **Bloqueada por:** nenhuma
- **Branch:** `feat/juno/fluxo-principal-da-demo-23`

## 1. Contexto e critérios

### Problema

A tela de cadastro pede o WhatsApp e o envia (`cadastro.component.ts`, linha 55), mas a API o descarta: o
`UsuarioCadastroDTO` é `Pick<Usuario, 'nome' | 'email' | 'senha'>` e o `CadastrarClienteUseCase` não passa o
`whatsapp` para a `UsuarioFactory`. Toda conta criada pela tela nasce sem número, e o contrato (13) ficaria
sem o link do WhatsApp do prestador. Além disso, `POST /solicitacoes` e `POST /orcamentos` aceitam pedido e
orçamento de quem não tem número.

### Objetivo

- `POST /clientes` e `POST /clientes-prestadores` guardam o `whatsapp` quando ele vem, validado pelo VO de
  telefone (formato inválido → 422), e criam a conta sem ele.
- `POST /solicitacoes` recusa quem não tem WhatsApp com 422 `OperacaoNaoPermitidaError` ("Cadastre um número
  de WhatsApp antes de fazer um pedido."), sem gravar nada.
- `POST /orcamentos` recusa quem não tem WhatsApp com 422 `OperacaoNaoPermitidaError` ("Cadastre um número de
  WhatsApp antes de enviar um orçamento."), sem gravar nada.
- O seed de demo ganha uma conta sem WhatsApp (cliente e prestador), para testar a janela da task 24.

### Referências

- Spec: CA-22 e CA-24; decisões "O WhatsApp é opcional no cadastro…", "Sem WhatsApp, a cliente não faz
  pedido…" e "Os dados de demo ganham uma conta sem WhatsApp…" (seção 3, conversa e rodada de 2026-12-05).
- Design: nota **23** em "Notas da lista"; estratégia de testes (CA-22 → 201 com e sem o número, CA-24 → 422,
  mutação "cadastro sem guardar o WhatsApp, pedido e orçamento aceitos sem WhatsApp").
- `BuscarContratoPorIdUseCase`: padrão vigente de use-case que recebe o `IUsuarioRepository` e lê o
  `whatsapp` do usuário.
- `09-seed-contratos-demo.md`: última mudança no seed de demo (formato dos testes de integração).
- `24-janela-whatsapp.md` (ainda não aberta): usa a conta sem WhatsApp do seed.

### Critérios de aceite

CA-22 (só a parte da API: guardar o número quando vem e criar a conta sem ele; o campo opcional na tela é da
`24-janela-whatsapp.md`) e CA-24.

## 2. O que fazer nesta tarefa

### Fica fora

- A janela "Falta o seu WhatsApp" no front: `24-janela-whatsapp.md`.
- A tela de cadastro: o campo vira "WhatsApp (opcional)" na `24-janela-whatsapp.md`.
- Tela de editar perfil (spec, "Fica fora").
- Contas antigas sem número no banco: continuam válidas; só não fazem pedido nem orçamento até informar o número
  (pela janela da 24 ou por `PUT /clientes`).
- `PUT /clientes`: continua aceitando o `whatsapp` como opcional (não exige nem deixa apagar de propósito; o
  comportamento de hoje não muda).
- `telefone`: continua opcional.
- O detalhe do contrato e o `whatsappPrestador` (`BuscarContratoPorIdUseCase`): sem mudança.

### Decisões

- **WhatsApp opcional no cadastro:** o `CadastrarClienteUseCase` só repassa o número à factory, que já o
  valida pelo `TelefoneUsuarioValueObject` quando vem (`FormatoInvalidoError`) e o deixa vazio quando não vem.
  O número é exigido só no pedido e no orçamento — descartados: obrigatório no cadastro (`CampoObrigatorioVazioError`,
  como a task foi aberta e implementada primeiro; obriga a preencher tudo de uma vez); cadastro sem mudança
  (joga fora o número que a tela já manda) — decisão do Juno na revisão, 2026-12-05 (spec atualizada).
- **`UsuarioCadastroDTO` ganha o `whatsapp` opcional** (um `Pick` de `nome`, `email` e `senha` da entidade,
  mais `whatsapp?: string`); o `CadastrarClientePrestadorUseCase` só repassa o DTO e não muda — design, nota 23.
- **A checagem de pedido e orçamento mora nos use-cases de cadastro**, que passam a receber o
  `IUsuarioRepository` no construtor (padrão do `BuscarContratoPorIdUseCase`) e o `container.ts` passa o
  `usuarioRepository` já existente. Na solicitação, o usuário é o `dto.idCliente` (vem do JWT no controller)
  — design, nota 23; `AGENTS.md` (regra de negócio no use-case).
- **Orçamento — de onde vem o usuário:** o `idClienteLogado` do `OrcamentoCadastroDTO` vira obrigatório e o
  use-case busca o usuário por ele (o controller já o preenche com o JWT) — descartado: buscar o prestador
  pelo `idPrestador` e depois o usuário pelo `prestador.idCliente` (duas buscas e uma dependência a mais para
  um dado que já está no DTO) — rodada de abertura, Q3, 2026-12-05.
- **Usuário do token não encontrado:** `RecursoNaoEncontradoError('Cliente')` (404), padrão do
  `BuscarClientePorIdUseCase` e do `AtualizarClienteUseCase` — descartado: tratar como conta sem WhatsApp
  (422 com mensagem enganosa) — rodada de abertura, Q4, 2026-12-05.
- **Ordem da checagem nos dois use-cases:** logo depois da factory (erros de formato primeiro), antes das
  buscas de categoria, prestador direto e solicitação — descartado: no fim, antes do `inserir` (a pessoa
  corrigiria outro erro e só então descobriria que falta o número) — rodada de abertura, Q5, 2026-12-05.
- **Seed — conta sem WhatsApp:** "Paula Ribeiro", `sem.whatsapp.demo@exemplo.com`, cliente e prestador, sem
  `whatsapp`, com um serviço ativo em "Pedreiro" (como o do Carlos): ela vê o pedido aberto da cliente de demo
  e testa a janela do orçamento da 24 sem cadastrar serviço antes. Nenhum pedido nem orçamento dela. Entra no
  `apagarDadosDaDemo` (o `npm run seed:demo` a recria do zero, como as outras) e no resumo impresso pelo
  `seed-demo.ts` — descartados: outro nome/e-mail (Q1); perfil de prestador sem serviço (a tela "Meus
  serviços" está fora da spec, e o CA-23 do orçamento não seria testável) (Q2) — rodada de abertura,
  2026-12-05. Variar as categorias e ter um prestador "não escolhido" com orçamento ficou no estacionamento
  do Juno: a conta sem WhatsApp não pode ter orçamento (a API recusaria).
- **Swagger:** `UsuarioCadastroRequest` passa a ter o `whatsapp` nas propriedades, opcional; a descrição
  do 422 de `POST /solicitacoes` e de `POST /orcamentos` cita a recusa sem WhatsApp — design, nota 23.

### Em aberto

nada

### Passos

1. Rodar `tsc`, unitários e a integração do seed e anotar no Andamento (base).
2. Cadastro: `UsuarioCadastroDTO` com `whatsapp` opcional; `CadastrarClienteUseCase` repassa; testes do CA-22;
   Swagger do `UsuarioCadastroRequest`.
3. Solicitação: `IUsuarioRepository` no `CadastrarSolicitacaoUseCase` e no `container.ts`; checagem; teste do
   CA-24; descrição do 422 em `solicitacao.routes.ts`.
4. Orçamento: o mesmo no `CadastrarOrcamentoUseCase` (usuário pelo `idClienteLogado`, agora obrigatório no DTO); teste do CA-24; descrição do 422
   em `orcamento.routes.ts`.
5. Seed: conta sem WhatsApp, com o serviço em Pedreiro, no `DEMO`, no `semearDemo`, no `apagarDadosDaDemo` e no `seed-demo.ts`;
   teste de integração "deve criar a conta de demo sem WhatsApp, cliente e prestador"; o teste do CA-02 do
   seed passa a conferir que essa conta também volta ao estado inicial.
6. `tsc`, unitários, integração do seed e mutação manual.
7. Deixar a checagem manual pronta para o Juno (seção 3).

### Ler antes de começar

- `api/src/domain/dto/usuario/usuario-cadastro.dto.ts`
- `api/src/domain/use-cases/usuario/cliente/cadastrar-cliente/cadastrar-cliente.use-case.ts` e
  `cadastrar-cliente.use-case.unit.spec.ts`
- `api/src/domain/use-cases/usuario/shared/cadastrar-cliente-prestador/cadastrar-cliente-prestador.use-case.ts`
- `api/src/domain/entities/usuario/usuario.entity.ts`, `api/src/domain/factories/usuario.factory.ts` e
  `api/src/infra/repositories/usuario/usuario.mapper.ts` (por que a factory continua opcional)
- `api/src/domain/value-objects/usuario/telefone/telefone.vo.ts` e `api/src/domain/utils/value-objects.utils.ts`
- `api/src/domain/errors/operacao-nao-permitida.error.ts`
- `api/src/domain/use-cases/contrato/buscar-contrato-por-id/buscar-contrato-por-id.use-case.ts` (modelo da
  leitura do usuário)
- `api/src/domain/use-cases/solicitacao/cadastrar-solicitacao/cadastrar-solicitacao.use-case.ts` e
  `cadastrar-solicitacao.use-case.unit.spec.ts`
- `api/src/domain/use-cases/orcamento/cadastrar-orcamento/cadastrar-orcamento.use-case.ts` e
  `cadastrar-orcamento.use-case.unit.spec.ts`
- `api/src/domain/dto/orcamento/orcamento-cadastro.dto.ts` e
  `api/src/http/controllers/orcamento/orcamento.controller.ts` (o `idClienteLogado` vem do JWT)
- `api/src/test-helpers/usuario.mother.ts`
- `api/src/shared/container.ts`
- `api/src/infra/seed/demo.seed.ts`, `api/src/infra/seed/seed-demo.ts` e
  `api/src/infra/seed/demo.seed.integration.spec.ts`
- `api/src/http/docs/swagger.config.ts` (`UsuarioCadastroRequest`),
  `api/src/http/routes/solicitacao/solicitacao.routes.ts` e `api/src/http/routes/orcamento/orcamento.routes.ts`
  (422 do `POST`)

### Arquivos previstos

- Alterados:
  - `api/src/domain/dto/usuario/usuario-cadastro.dto.ts`
  - `cadastrar-cliente.use-case.ts` e `.unit.spec.ts`
  - `cadastrar-solicitacao.use-case.ts` e `.unit.spec.ts`
  - `cadastrar-orcamento.use-case.ts` e `.unit.spec.ts`
  - `api/src/domain/dto/orcamento/orcamento-cadastro.dto.ts` (`idClienteLogado` obrigatório)
  - `api/src/shared/container.ts`
  - `api/src/infra/seed/demo.seed.ts`, `seed-demo.ts` e `demo.seed.integration.spec.ts`
  - `api/src/http/docs/swagger.config.ts`, `solicitacao.routes.ts` e `orcamento.routes.ts` (só documentação)
  - `cadastrar-cliente-prestador.use-case.unit.spec.ts` e os `.unit.spec.ts` dos controllers de cliente e
    cliente-prestador, só se o DTO novo quebrar a compilação deles
  - `spec.md` e `design.md` da spec (WhatsApp opcional no cadastro, decisão da revisão)
  - esta task
- Nenhum criado.

### Não deve mudar

- `Usuario`, `UsuarioProps`, `UsuarioFactory`, `TelefoneUsuarioValueObject`, `usuario.mapper.ts` e o
  `UsuarioModel` (o `whatsapp` continua opcional no domínio e no banco).
- `AtualizarClienteUseCase` e `AtualizarClienteDTO` (`PUT /clientes`).
- As respostas de `POST /clientes` e `POST /clientes-prestadores` (`id`, `idPrestador`, `nome`, `email`).
- As regras de hoje de solicitação e orçamento (categoria, subcategoria, prestador direto, própria
  solicitação, status, visibilidade) e suas mensagens.
- `BuscarContratoPorIdUseCase`, `CadastrarClientePrestadorUseCase` e o front.
- As contas, o serviço, os pedidos, os orçamentos e os contratos de demo que já existem.

Precisou alterar um arquivo fora dos previstos, uma dependência, um schema ou um contrato da API?
Pare e avise antes: isso é mudança de escopo e precisa ser aprovada (e registrada nesta task).

### Impacto

- **Contrato da API:** sim — `POST /clientes` e `POST /clientes-prestadores` passam a aceitar e guardar o
  `whatsapp` opcional (422 de formato inválido quando vem); `POST /solicitacoes` e `POST /orcamentos` ganham um 422 novo para
  quem não tem número. Respostas de sucesso não mudam. (Mais de um recurso, mas já decidido no design: não
  é motivo de spec nova.)
- **Banco:** não — o schema já tem `whatsapp` opcional; só o seed de demo grava uma conta a mais.
- **Front:** não — a tela de cadastro já envia o número; o campo opcional e a janela são da `24-janela-whatsapp.md`.
- **Permissões e segurança:** sim — nova barreira de negócio em `POST /solicitacoes` e `POST /orcamentos`
  (contas sem número recebem 422); quem pode chamar as rotas não muda.
- **Testes existentes que mudam de propósito:** sim — `cadastrar-cliente.use-case.unit.spec.ts` "deve criar
  usuário com dados válidos" (o DTO passa a levar o `whatsapp`); em `cadastrar-solicitacao.use-case.unit.spec.ts`
  e `cadastrar-orcamento.use-case.unit.spec.ts`, todos os testes (construtor com o `IUsuarioRepository`
  mockado, devolvendo um usuário com número; no orçamento, os testes que hoje montam o DTO sem
  `idClienteLogado` passam a informá-lo); `demo.seed.integration.spec.ts` "deve voltar ao estado
  inicial sem tocar em outras contas (CA-02)" (a contagem por e-mail inclui a conta nova). Procurado por
  "CadastrarClienteUseCase", "CadastrarSolicitacaoUseCase", "CadastrarOrcamentoUseCase",
  "CadastrarClientePrestador", "idClienteLogado" e "semearDemo" nos `.spec.ts`: os controllers usam os
  use-cases mockados e só mudam se o tipo do DTO quebrar a compilação.
- **Documentação:** sim — Swagger (`UsuarioCadastroRequest` e os 422 dos dois `POST`) e os JSDoc dos três
  use-cases (`@throws`). `api/docs/Rotas.md` não muda (só nomeia as rotas, sem campos).

Teste que quebrar e não estiver no eixo de testes é regressão até prova em contrário.

## 3. Como validar o que foi feito

**Antes de começar:** rode as suítes abaixo e anote o resultado no Andamento.

| Critério | Teste que prova |
|---|---|
| CA-22 | `cadastrar-cliente.use-case.unit.spec.ts` — "deve guardar o WhatsApp informado no cadastro (CA-22)" |
| CA-22 | `cadastrar-cliente.use-case.unit.spec.ts` — "deve concluir o cadastro sem WhatsApp (CA-22)" |
| CA-24 | `cadastrar-solicitacao.use-case.unit.spec.ts` — "deve recusar o pedido de quem não tem WhatsApp sem inserir (CA-24)" |
| CA-24 | `cadastrar-orcamento.use-case.unit.spec.ts` — "deve recusar o orçamento de quem não tem WhatsApp sem inserir (CA-24)" |

O de guardar e os dois do CA-24 falham no código de hoje: o cadastro descarta o número; pedido e orçamento não
leem o usuário. O "concluir o cadastro sem WhatsApp" já passa hoje: ele prova junto da mutação que volta a
exigir o número no cadastro. Os de recusa conferem a mensagem exata da spec e que o `inserir` do repositório
não foi chamado.

Comandos (Docker `node:22`, da raiz do projeto):

- `rtk docker run --rm -v "$PWD/api":/app -w /app node:22 npx tsc --noEmit`
- `rtk docker run --rm -v "$PWD/api":/app -w /app node:22 npm run test:unit`
- `rtk docker run --rm -v "$PWD/api":/app -w /app node:22 npm run test:integration -- --runInBand src/infra/seed`
- **Mutação manual:** no cadastro, não repassar o número à factory; no cadastro, exigir o número; na
  solicitação, tirar a checagem; no orçamento, tirar a checagem; trocar as duas mensagens entre si; no seed,
  criar a conta nova com WhatsApp; no seed, criar a conta nova sem o serviço (7 mutantes; todos devem ser
  detectados).
- **Checagem manual** (do Juno, pelo Swagger do `contrataai-api-dev`, com o prefixo `/contrataai-api`; reiniciar
  o container antes, porque o `ts-node` não recarrega, e rodar o seed de demo por `docker exec`):
  `POST /clientes-prestadores` com o número → 201 e o `GET /clientes` da conta nova mostra o `whatsapp`; sem o
  número → 201, e com essa conta `POST /solicitacoes` → 422 do CA-24; entrar com a conta sem WhatsApp do seed →
  `POST /solicitacoes` → 422 "Cadastre um número de WhatsApp antes de fazer um pedido." e `POST /orcamentos`
  no pedido aberto da cliente de demo → 422 "Cadastre um número de WhatsApp antes de enviar um orçamento.";
  com a cliente de demo, `POST /solicitacoes` continua 201.

A task só está concluída com todos os comandos passando e a evidência registrada no fechamento.
"Terminei" sem evidência não conta: se uma checagem não pôde ser feita, diga qual e por quê.

## 4. Andamento

- 2026-12-05 — iniciar: aprovada pelo Juno; branch `feat/juno/fluxo-principal-da-demo-23` criada a partir da `main` no commit de base `20894da0`.
- 2026-12-05 — base de achados da governança (2):

```text
.agents/docs/specs/2026-12-01-fluxo-principal-da-demo/spec.md [AVISO] md.criterio-lacuna critério: sequência com lacuna (CA-10); ok se foi removido numa atualização
.agents/skills/spec/SKILL.md [AVISO] governanca.skill-pendente pendência: skill 'adr' citada, ainda não existe
```

- 2026-12-05 — o iniciar avisou "talvez spec" (critérios 3 e 4). Falso positivo, já dito na abertura: a task é
  fatia da spec e a mudança de contrato está decidida na nota 23 do design; segue como task.
- 2026-12-05 — testes antes de começar (Docker `node:22`, no `20894da0`, antes de qualquer edição de código):
  `tsc --noEmit` sem erro; unitários 83 suítes / 477 testes passando; integração 12 suítes / 125 testes
  passando. A primeira tentativa (unitários e integração no mesmo container, workers padrão) foi morta por
  falta de memória (exit 137) e fechou o app; rodado de novo com `--maxWorkers=1` / `--runInBand` e
  `--memory=1500m` no container.

- 2026-12-05 — implementação: cadastro exige e guarda o `whatsapp`; `CadastrarSolicitacaoUseCase` e
  `CadastrarOrcamentoUseCase` recebem o `IUsuarioRepository` e recusam quem não tem número; seed com a conta
  "Paula Ribeiro" sem WhatsApp e com serviço em Pedreiro; Swagger e JSDoc.
- 2026-12-05 — fora dos previstos: `api/src/test-helpers/usuario.mother.ts` (o `criarDTOValido` passa a
  levar um `whatsapp` válido por padrão, respeitando `whatsapp: undefined` passado de propósito) e
  `api/src/test-helpers/orcamento.mother.ts` (o `criarDTO` passa a gerar o `idClienteLogado`, agora
  obrigatório). São os object mothers dos DTOs que mudaram; sem eles, todo teste que monta esses DTOs
  quebraria.
- 2026-12-05 — testes existentes apertados: com a checagem nova, um teste que só confere a classe do erro
  (`OperacaoNaoPermitidaError`, `RecursoNaoEncontradoError`) passaria pelo motivo errado. Os de "própria
  solicitação", "solicitação não aberta" e "solicitação não existe" (orçamento) e os de "categoria" e
  "prestador direto" não existem (solicitação) passam a conferir também a mensagem. Testes novos fora da
  tabela: formato inválido no cadastro e usuário logado não encontrado (solicitação e orçamento, Q4).
- 2026-12-05 — correção da base: a execução da integração (`--testPathPattern=integration src/infra/seed`)
  incluiu o `demo.seed.unit.spec.ts` (11 testes). A base de integração de verdade era 11 suítes / 114 testes
  (conferido com `--listTests`).
- 2026-12-05 — testes no fim (Docker `node:22`, `--memory=1500m`): `tsc --noEmit` sem erro; unitários 83
  suítes / 484 testes (+7), todos passando (inclui o teste do Swagger com `failOnErrors`); integração 11
  suítes / 115 testes (+1), `--runInBand`, todos passando.
- 2026-12-05 — mutação manual (um mutante por vez, só a suíte afetada, arquivo restaurado e conferido byte a
  byte): sem a exigência no cadastro → 1 falha (CA-22 de recusa); exigir o `telefone` no lugar → 3 falhas;
  não repassar o número à factory → 2 falhas (CA-22 de guardar); sem a checagem na solicitação → 1 falha
  (CA-24); sem a checagem no orçamento → 1 falha (CA-24); mensagens trocadas → 1 falha em cada suíte (CA-24);
  seed criando a conta nova com WhatsApp → 1 falha; seed sem o serviço da conta nova → 2 falhas. 8 mutantes,
  8 detectados.

- 2026-12-05 — mudança de escopo na revisão (decisão do Juno): o WhatsApp fica **opcional no cadastro** e é
  exigido só no pedido e no orçamento, para o cadastro ser rápido e o número ser pedido só quando precisa. Na
  tela de cadastro, o campo continua, como "WhatsApp (opcional)", na 24 (resposta A). Spec voltou a
  `rascunho` (decisão, tabela "Hoje / Depois", CA-22) e o design mudou (estratégia de testes, nota 23, nota 24
  e a 24 passa a cobrir o CA-22 da tela); aguarda reaprovação do Juno.
- 2026-12-05 — código ajustado: sai a exigência do `CadastrarClienteUseCase` (continua repassando o número);
  `UsuarioCadastroDTO` com `whatsapp?`; o teste de recusa do CA-22 vira "deve concluir o cadastro sem WhatsApp
  (CA-22)"; `whatsapp` sai do `required` do Swagger. Pedido, orçamento e seed sem mudança.
- 2026-12-05 — testes depois do ajuste: `tsc --noEmit` sem erro; unitários 83 suítes / 484 testes; integração
  11 suítes / 115 testes; todos passando. Mutação do cadastro refeita: não repassar o número → 2 falhas (CA-22
  de guardar e formato inválido); exigir o número → 1 falha ("deve concluir o cadastro sem WhatsApp (CA-22)").
  Os mutantes de pedido, orçamento e seed (código sem mudança) continuam valendo. 7 mutantes, 7 detectados.
- 2026-12-05 — checagem manual do Juno pelo Swagger (container reiniciado e seed rodado): `POST /clientes-prestadores`
  com o número → 201 e o número gravado (conta "Matheus Souza", conferida também no banco); sem o número → 201
  (conta "Juninho", gravada sem `whatsapp`). A resposta do `POST` não traz o `whatsapp` (contrato da resposta
  sem mudança, como previsto). O schema do cadastro só apareceu com o `whatsapp` opcional depois de recarregar
  a página sem cache (o `swagger-ui-init.js` estava em cache no navegador; a API já servia o schema novo).
- 2026-12-05 — spec reaprovada pelo Juno (`approve_spec.py`: `rascunho` → `em andamento`).
- 2026-12-05 — encerrada: aprovada pelo Juno; governança sem erro novo (2 antigos).

## 5. Fechamento

- **O que foi feito:** `POST /clientes` e `POST /clientes-prestadores` guardam o `whatsapp` quando vem (formato
  inválido → 422 do VO de telefone) e criam a conta sem ele. `POST /solicitacoes` e `POST /orcamentos` recusam
  quem não tem número (422 `OperacaoNaoPermitidaError`, mensagens da spec), logo depois da factory e antes das
  outras buscas; usuário do token inexistente → 404 `Cliente`. O `idClienteLogado` do DTO de orçamento ficou
  obrigatório. O seed de demo cria a conta "Paula Ribeiro" (`sem.whatsapp.demo@exemplo.com`), cliente e
  prestadora, sem WhatsApp, com um serviço em Pedreiro. Swagger (`UsuarioCadastroRequest` e os 422 dos dois
  `POST`) e JSDoc acompanham. Spec e design atualizados com o WhatsApp opcional no cadastro.
- **Arquivos alterados:** os previstos, menos os `.unit.spec.ts` dos controllers e do
  `CadastrarClientePrestadorUseCase` (o DTO novo não quebrou a compilação deles), e mais
  `api/src/test-helpers/usuario.mother.ts` e `api/src/test-helpers/orcamento.mother.ts` (motivo no Andamento).
- **Decisões tomadas no caminho:** WhatsApp opcional no cadastro, exigido só no pedido e no orçamento (decisão
  do Juno na revisão; spec e design atualizados); mothers de DTO atualizados (o padrão gera dados válidos; o
  teste do CA-22 passa `whatsapp: undefined` de propósito); testes de erro que só conferiam a classe passaram
  a conferir a mensagem, para não passarem pelo motivo errado depois da checagem nova; o teste "concluir sem
  WhatsApp" percorre ausente, vazio e só espaços num `it` só, para o nome ficar igual ao da tabela.
- **Testes antes de começar:** no `20894da0`: `tsc` sem erro; unitários 83 suítes / 477 testes; integração 11
  suítes / 114 testes; todos passando. Nenhuma falha anterior.
- **Testes no fim:** `tsc` sem erro; unitários 83 suítes / 484 testes; integração 11 suítes / 115 testes; todos
  passando. Mutação: 7 mutantes, 7 mortos.
- **Evidência por critério:** CA-22 → "deve guardar o WhatsApp informado no cadastro (CA-22)" e "deve concluir o
  cadastro sem WhatsApp (CA-22)" passando; CA-24 → "deve recusar o pedido de quem não tem WhatsApp sem inserir
  (CA-24)" e "deve recusar o orçamento de quem não tem WhatsApp sem inserir (CA-24)" passando.
- **Checagens não feitas:** na checagem manual, o Juno conferiu o cadastro com e sem o número (Andamento);
  as recusas de `POST /solicitacoes` e `POST /orcamentos` sem WhatsApp não foram relatadas na checagem manual
  (provadas pelos testes do CA-24 e pela mutação).
- **Ficou para depois:** seed mais variado (prestadores em outras categorias, um prestador "não escolhido"
  com orçamento): estacionamento do Juno. O campo opcional na tela de cadastro e a janela:
  `24-janela-whatsapp.md`.
- **Commits entregues:**

  ```text
  docs(usuario): Torna o WhatsApp opcional no cadastro na spec do fluxo

  - o WhatsApp deixa de ser obrigatório no cadastro: fica guardado
    quando informado e é exigido só no pedido e no orçamento;
  - o CA-22 e a decisão mudam; a tela de cadastro marca o campo como
    opcional na task 24.

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/23-whatsapp-obrigatorio-api.md
  ```

  Arquivos:
  - `.agents/docs/specs/2026-12-01-fluxo-principal-da-demo/spec.md`
  - `.agents/docs/specs/2026-12-01-fluxo-principal-da-demo/design.md`

  ```text
  feat(usuario): Guarda o WhatsApp informado no cadastro

  - POST /clientes e POST /clientes-prestadores guardam o whatsapp
    enviado, validado pelo VO de telefone;
  - sem o número, a conta é criada normalmente;
  - o Swagger do cadastro documenta o whatsapp como opcional.

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/23-whatsapp-obrigatorio-api.md
  ```

  Arquivos:
  - `api/src/domain/dto/usuario/usuario-cadastro.dto.ts`
  - `api/src/domain/use-cases/usuario/cliente/cadastrar-cliente/cadastrar-cliente.use-case.ts`
  - `api/src/domain/use-cases/usuario/cliente/cadastrar-cliente/cadastrar-cliente.use-case.unit.spec.ts`
  - `api/src/test-helpers/usuario.mother.ts`
  - `api/src/http/docs/swagger.config.ts`

  ```text
  feat(solicitacao): Recusa pedido e orçamento de quem não tem WhatsApp

  - POST /solicitacoes e POST /orcamentos conferem o WhatsApp do usuário
    logado e recusam com 422 quem não tem número;
  - o idClienteLogado do orçamento passa a ser obrigatório;
  - usuário do token não encontrado responde 404;
  - testes de erro passam a conferir a mensagem, além da classe.

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/23-whatsapp-obrigatorio-api.md
  ```

  Arquivos:
  - `api/src/domain/use-cases/solicitacao/cadastrar-solicitacao/cadastrar-solicitacao.use-case.ts`
  - `api/src/domain/use-cases/solicitacao/cadastrar-solicitacao/cadastrar-solicitacao.use-case.unit.spec.ts`
  - `api/src/domain/use-cases/orcamento/cadastrar-orcamento/cadastrar-orcamento.use-case.ts`
  - `api/src/domain/use-cases/orcamento/cadastrar-orcamento/cadastrar-orcamento.use-case.unit.spec.ts`
  - `api/src/domain/dto/orcamento/orcamento-cadastro.dto.ts`
  - `api/src/test-helpers/orcamento.mother.ts`
  - `api/src/shared/container.ts`
  - `api/src/http/routes/solicitacao/solicitacao.routes.ts`
  - `api/src/http/routes/orcamento/orcamento.routes.ts`

  ```text
  feat(usuario): Cria a conta sem WhatsApp no seed de demo

  - o seed de demo cria a Paula Ribeiro, cliente e prestadora, sem
    WhatsApp e com um serviço em Pedreiro, para testar a janela que
    pede o número;
  - a conta é recriada do zero a cada seed, como as outras.

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/23-whatsapp-obrigatorio-api.md
  ```

  Arquivos:
  - `api/src/infra/seed/demo.seed.ts`
  - `api/src/infra/seed/seed-demo.ts`
  - `api/src/infra/seed/demo.seed.integration.spec.ts`

  ```text
  docs(usuario): Fecha a task do WhatsApp no pedido e no orçamento

  - fechamento da task 23 com a mudança de escopo (WhatsApp opcional no
    cadastro), os testes de antes e depois e a mutação manual (7
    mutantes, 7 detectados).

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/23-whatsapp-obrigatorio-api.md
  ```

  Arquivos:
  - `.agents/docs/specs/2026-12-01-fluxo-principal-da-demo/tasks/23-whatsapp-obrigatorio-api.md`
