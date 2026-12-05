# Task: API: WhatsApp obrigatório

- **Status:** `aberta`
- **Criado em:** 2026-12-05
- **Atualizado em:** 2026-12-05 — respostas da rodada de abertura (Q1 a Q5)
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

- `POST /clientes` e `POST /clientes-prestadores` guardam o `whatsapp` enviado, validado pelo VO de telefone,
  e recusam o cadastro sem ele com 422 `CampoObrigatorioVazioError` ("O campo 'whatsapp' é obrigatório.").
- `POST /solicitacoes` recusa quem não tem WhatsApp com 422 `OperacaoNaoPermitidaError` ("Cadastre um número
  de WhatsApp antes de fazer um pedido."), sem gravar nada.
- `POST /orcamentos` recusa quem não tem WhatsApp com 422 `OperacaoNaoPermitidaError` ("Cadastre um número de
  WhatsApp antes de enviar um orçamento."), sem gravar nada.
- O seed de demo ganha uma conta sem WhatsApp (cliente e prestador), para testar a janela da task 24.

### Referências

- Spec: CA-22 e CA-24; decisões "O WhatsApp é obrigatório no cadastro…", "Sem WhatsApp, a cliente não faz
  pedido…" e "Os dados de demo ganham uma conta sem WhatsApp…" (seção 3, conversa e rodada de 2026-12-05).
- Design: nota **23** em "Notas da lista"; estratégia de testes (CA-22 e CA-24 → 422, mutação "cadastro sem
  exigir o WhatsApp, pedido e orçamento aceitos sem WhatsApp").
- `BuscarContratoPorIdUseCase`: padrão vigente de use-case que recebe o `IUsuarioRepository` e lê o
  `whatsapp` do usuário.
- `09-seed-contratos-demo.md`: última mudança no seed de demo (formato dos testes de integração).
- `24-janela-whatsapp.md` (ainda não aberta): usa a conta sem WhatsApp do seed.

### Critérios de aceite

CA-22 (só a parte da API: guardar o número e recusar o cadastro sem ele; a mensagem "WhatsApp é obrigatório."
é da validação da tela, que já existe) e CA-24.

## 2. O que fazer nesta tarefa

### Fica fora

- A janela "Falta o seu WhatsApp" no front: `24-janela-whatsapp.md`.
- A tela de cadastro: já envia o `whatsapp` e já o exige no formulário.
- Tela de editar perfil (spec, "Fica fora").
- Contas antigas sem número no banco: continuam válidas; só não fazem pedido nem orçamento até informar o número
  (pela janela da 24 ou por `PUT /clientes`).
- `PUT /clientes`: continua aceitando o `whatsapp` como opcional (não exige nem deixa apagar de propósito; o
  comportamento de hoje não muda).
- `telefone`: continua opcional.
- O detalhe do contrato e o `whatsappPrestador` (`BuscarContratoPorIdUseCase`): sem mudança.

### Decisões

- **A exigência mora no `CadastrarClienteUseCase`, não na entidade nem na `UsuarioFactory`:** o use-case lança
  `CampoObrigatorioVazioError('whatsapp')` quando `isStringVazia(dto.whatsapp)` e passa o número para a
  factory, que já valida o formato pelo `TelefoneUsuarioValueObject` (`FormatoInvalidoError`). A entidade e a
  factory continuam com o `whatsapp` opcional — descartado: tornar obrigatório na factory/entidade (o
  `usuario.mapper.ts` da infra monta todo usuário lido do banco pela mesma `UsuarioFactory.criar`, e as contas
  antigas sem número deixariam de carregar) — leitura do código, 2026-12-05.
- **`UsuarioCadastroDTO` ganha o `whatsapp`** (`Pick<Usuario, 'nome' | 'email' | 'senha' | 'whatsapp'>`); o
  `CadastrarClientePrestadorUseCase` só repassa o DTO e não muda — design, nota 23.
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
- **Swagger:** `UsuarioCadastroRequest` passa a ter `whatsapp` em `required` e nas propriedades; a descrição
  do 422 de `POST /solicitacoes` e de `POST /orcamentos` cita a recusa sem WhatsApp — design, nota 23.

### Em aberto

nada

### Passos

1. Rodar `tsc`, unitários e a integração do seed e anotar no Andamento (base).
2. Cadastro: `UsuarioCadastroDTO` com `whatsapp`; `CadastrarClienteUseCase` exige e repassa; testes do CA-22;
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
- `api/src/domain/errors/campo-obrigatorio-vazio.error.ts` e `api/src/domain/errors/operacao-nao-permitida.error.ts`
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

- **Contrato da API:** sim — `POST /clientes` e `POST /clientes-prestadores` passam a exigir o `whatsapp`
  (422 sem ele, 422 de formato inválido); `POST /solicitacoes` e `POST /orcamentos` ganham um 422 novo para
  quem não tem número. Respostas de sucesso não mudam. (Mais de um recurso, mas já decidido no design: não
  é motivo de spec nova.)
- **Banco:** não — o schema já tem `whatsapp` opcional; só o seed de demo grava uma conta a mais.
- **Front:** não — a tela de cadastro já envia e exige o número; a janela é da `24-janela-whatsapp.md`.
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
| CA-22 | `cadastrar-cliente.use-case.unit.spec.ts` — "deve recusar o cadastro sem WhatsApp sem inserir o usuário (CA-22)" |
| CA-24 | `cadastrar-solicitacao.use-case.unit.spec.ts` — "deve recusar o pedido de quem não tem WhatsApp sem inserir (CA-24)" |
| CA-24 | `cadastrar-orcamento.use-case.unit.spec.ts` — "deve recusar o orçamento de quem não tem WhatsApp sem inserir (CA-24)" |

Os quatro falham no código de hoje: o cadastro descarta o número e aceita a conta sem ele; pedido e orçamento
não leem o usuário. Os de recusa conferem o tipo do erro, a mensagem exata da spec e que o `inserir` do
repositório não foi chamado.

Comandos (Docker `node:22`, da raiz do projeto):

- `rtk docker run --rm -v "$PWD/api":/app -w /app node:22 npx tsc --noEmit`
- `rtk docker run --rm -v "$PWD/api":/app -w /app node:22 npm run test:unit`
- `rtk docker run --rm -v "$PWD/api":/app -w /app node:22 npm run test:integration -- --runInBand src/infra/seed`
- **Mutação manual:** no cadastro, tirar a exigência (só repassar o número); exigir o `telefone` no lugar do
  `whatsapp`; não repassar o número à factory; na solicitação, tirar a checagem; no orçamento, tirar a
  checagem; trocar as duas mensagens entre si; no seed, criar a conta nova com WhatsApp; no seed, criar a
  conta nova sem o serviço (8 mutantes; todos devem ser detectados).
- **Checagem manual** (do Juno, pelo Swagger do `contrataai-api-dev`, com o prefixo `/contrataai-api`; reiniciar
  o container antes, porque o `ts-node` não recarrega, e rodar o seed de demo por `docker exec`):
  `POST /clientes-prestadores` sem `whatsapp` → 422 "O campo 'whatsapp' é obrigatório."; com o número → 201 e
  o `GET /clientes` da conta nova mostra o `whatsapp`; entrar com a conta sem WhatsApp do seed →
  `POST /solicitacoes` → 422 "Cadastre um número de WhatsApp antes de fazer um pedido." e `POST /orcamentos`
  no pedido aberto da cliente de demo → 422 "Cadastre um número de WhatsApp antes de enviar um orçamento.";
  com a cliente de demo, `POST /solicitacoes` continua 201.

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
