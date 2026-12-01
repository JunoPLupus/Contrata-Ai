# Task: Exigir subcategoria no serviço e na solicitação

- **Status:** `concluída`
- **Criado em:** 2026-11-30
- **Atualizado em:** 2026-11-30 — concluída (aprovada pelo Juno)
- **Tipo:** `feat`
- **Alcance:** `só API`
- **Modo:** `agente implementa, Juno revisa`
- **Spec:** não se aplica
- **Bloqueada por:** não se aplica
- **Branch:** `feat/juno/exigir-subcategoria`

## 1. Contexto e critérios

### Problema

Serviço e solicitação aceitam uma categoria pai, mas o item 6 das notas decidiu que eles referenciam sempre a subcategoria (folha); com pai, a combinação por `idCategoria` nunca encontra ninguém.

### Objetivo

Cadastrar serviço, trocar a categoria do serviço e cadastrar solicitação com uma categoria pai respondem 422 com mensagem clara, sem gravar nada.

### Referências

Item 6 das notas do Juno; tasks `2026-11-30-seed-categorias.md` e `2026-11-30-renomear-id-categoria-pai.md`.

### CA-01: Cadastro de serviço com categoria pai é recusado

- **Dado** uma categoria sem `idCategoriaPai` (pai)
- **Quando** o prestador cadastra um serviço com ela (`POST /servicos`)
- **Então** recebe `OperacaoNaoPermitidaError` (422) "Escolha uma subcategoria: as categorias principais só agrupam outras." e o serviço não é inserido

### CA-02: Troca para categoria pai no serviço é recusada

- **Dado** um serviço do prestador e uma categoria pai
- **Quando** o prestador envia essa categoria no `PATCH /servicos/:id`
- **Então** recebe o mesmo erro e o serviço não é atualizado

### CA-03: Solicitação com categoria pai é recusada

- **Dado** uma categoria pai
- **Quando** o cliente cadastra uma solicitação com ela (`POST /solicitacoes`)
- **Então** recebe o mesmo erro e a solicitação não é inserida

## 2. O que fazer nesta tarefa

### Fica fora

- Filtros de busca por categoria pai (`GET /prestadores?idCategoria=`, solicitações disponíveis): estacionamento.
- Quem recebe solicitações do "Outros" de um pai (hoje só quem tem serviço exatamente no "Outros"): estacionamento.
- Validar a hierarquia ao criar categorias (não há rota de cadastro; o seed já garante 2 níveis).

### Decisões

- Subcategoria = categoria com `idCategoriaPai`, pelo método `ehSubcategoria()` da entidade — descartada: consultar se tem filhas (consulta a mais; pai sem filhas passaria) — rodada de 2026-11-30.
- `OperacaoNaoPermitidaError` com "Escolha uma subcategoria: as categorias principais só agrupam outras." — descartada: `FormatoInvalidoError('idCategoria')` (mensagem genérica e enganosa: o id é válido) — rodada de 2026-11-30.
- Filtros de busca ficam fora — descartada: tratar busca por pai aqui (outra responsabilidade) — rodada de 2026-11-30.
- Entidade só responde (boolean) e o use-case lança o erro com a mensagem literal, como `podeSerAlterada()` na avaliação — padrão vigente (nenhuma entidade lança erro).

### Em aberto

nada

### Passos

1. `Categoria.ehSubcategoria()`.
2. Nos três use-cases, depois do 404 da categoria: `if (!categoria.ehSubcategoria()) throw new OperacaoNaoPermitidaError(...)`; JSDoc com o `@throws`.
3. Testes dos CAs; testes de sucesso existentes passam a usar uma subcategoria no mock.
4. Swagger: exemplo do 422 novo em `POST /servicos`, `PATCH /servicos/{id}` e `POST /solicitacoes`.

### Ler antes de começar

- `api/src/domain/entities/categoria/categoria.entity.ts`
- `api/src/domain/use-cases/avaliacao/atualizar-avaliacao/atualizar-avaliacao.use-case.ts`
- `api/src/http/routes/servico/servico.routes.ts`

### Arquivos previstos

- `api/src/domain/entities/categoria/categoria.entity.ts`
- `api/src/domain/use-cases/servico/cadastrar-servico/cadastrar-servico.use-case.ts` e `.unit.spec.ts`
- `api/src/domain/use-cases/servico/atualizar-servico/atualizar-servico.use-case.ts` e `.unit.spec.ts`
- `api/src/domain/use-cases/solicitacao/cadastrar-solicitacao/cadastrar-solicitacao.use-case.ts` e `.unit.spec.ts`
- `api/src/http/routes/servico/servico.routes.ts`, `api/src/http/routes/solicitacao/solicitacao.routes.ts`

### Não deve mudar

- `atualizar-solicitacao` (não troca categoria) e os use-cases de busca por categoria.
- Model, DTOs e rotas de categoria.

Precisou alterar um arquivo fora dos previstos, uma dependência, um schema ou um contrato da API?
Pare e avise antes: isso é mudança de escopo e precisa ser aprovada (e registrada nesta task).

### Impacto

- **Contrato da API:** sim — `POST /servicos`, `PATCH /servicos/:id` e `POST /solicitacoes` ganham um 422 novo para categoria pai
- **Banco:** não
- **Front:** não (o select em cascata já leva à subcategoria)
- **Permissões e segurança:** não
- **Testes existentes que mudam de propósito:** sim — testes de sucesso dos três use-cases que mockam `CategoriaMother.criarValido()` sem pai passam a mockar uma subcategoria ("deve cadastrar um serviço com dados válidos", "deve validar idCategoria quando fornecido na atualização", "deve cadastrar uma solicitação geral com dados válidos" e afins)
- **Documentação:** sim — exemplos de 422 no Swagger das três rotas

Teste que quebrar e não estiver no eixo de testes é regressão até prova em contrário.

## 3. Como validar o que foi feito

**Antes de começar:** rode as suítes que a task afeta (lista abaixo) e anote o resultado no
Andamento. Assim, o que já estava quebrado não se confunde com o que a task quebrou.

| Critério | Teste que prova |
|---|---|
| CA-01 | `cadastrar-servico.use-case.unit.spec.ts` — "deve recusar categoria pai sem inserir o serviço (CA-01)" |
| CA-02 | `atualizar-servico.use-case.unit.spec.ts` — "deve recusar troca para categoria pai sem atualizar (CA-02)" |
| CA-03 | `cadastrar-solicitacao.use-case.unit.spec.ts` — "deve recusar categoria pai sem inserir a solicitação (CA-03)" |

Comandos (em `api/`, Docker `node:22`):

- `rtk npx tsc --noEmit`
- `rtk npm run test:unit`
- `rtk npm run test:integration -- --runInBand`
- **Mutação manual:** `ehSubcategoria()` sempre `true`; retirar a checagem de cada use-case (3); trocar a ordem para inserir antes de checar.
- **Checagem manual:** com o seed no Mongo de dev, `POST /servicos` com o id de um pai (422) e de uma subcategoria (201).

A task só está concluída com todos os comandos passando e a evidência registrada no fechamento.
"Terminei" sem evidência não conta: se uma checagem não pôde ser feita, diga qual e por quê.

## 4. Andamento

- 2026-11-30 — iniciar: aprovada pelo Juno; branch `feat/juno/exigir-subcategoria` criada a partir da `main` no commit de base `12c1e4c1`.
- 2026-11-30 — base de achados da governança (1):

```text
.agents/skills/spec/SKILL.md [AVISO] governanca.skill-pendente pendência: skill 'adr' citada, ainda não existe
```
- 2026-11-30 — antes: `tsc` ok; unitários 81 suítes / 440 testes; integração 10 suítes / 109 testes (Docker `node:22`).
- 2026-11-30 — implementados `ehSubcategoria()`, a checagem nos três use-cases, os testes dos CAs e os exemplos de 422 no Swagger.
- 2026-11-30 — mutação manual: 5 mutantes, 5 mortos.
- 2026-11-30 — checagem manual na API com o Mongo de dev: pai → 422 nas três rotas; subcategoria → 201; o serviço manteve a categoria depois do PATCH recusado; o spec gerado tem o exemplo `categoriaPai` nas três rotas.
- 2026-11-30 — encerrada: aprovada pelo Juno; governança sem erro novo (1 antigos).

## 5. Fechamento

- **O que foi feito:** `Categoria.ehSubcategoria()` (tem `idCategoriaPai`); `cadastrar-servico`, `atualizar-servico` (quando troca a categoria) e `cadastrar-solicitacao` lançam `OperacaoNaoPermitidaError` (422) com categoria pai, antes de gravar; Swagger com o exemplo `categoriaPai` nas três rotas.
- **Arquivos alterados:** os 9 previstos e a própria task; nenhum fora da lista.
- **Decisões tomadas no caminho:** os 422 das rotas passaram de `example` a `examples` (o que já havia + `categoriaPai`), como em `avaliacao.routes.ts`; os mocks de sucesso usam `CategoriaMother.criarValido({ idCategoriaPai: 'id-categoria-pai' })`, sem mexer no mother.
- **Testes antes de começar:** `tsc` ok; unitários 81 suítes / 440 testes; integração 10 suítes / 109 testes.
- **Testes no fim:** `tsc` ok; unitários 81 suítes / 443 testes (3 novos, um por CA); integração 10 suítes / 109 testes. Mutação: 5 mutantes, 5 mortos — `ehSubcategoria()` sempre `true` (CA-01, CA-02, CA-03); checagem removida de cada use-case (o CA de cada um); no `atualizar-servico`, trocar a categoria antes de checar (CA-02).
- **Evidência por critério:** CA-01 → teste "deve recusar categoria pai sem inserir o serviço (CA-01)" passando; CA-02 → teste "deve recusar troca para categoria pai sem atualizar (CA-02)" passando; CA-03 → teste "deve recusar categoria pai sem inserir a solicitação (CA-03)" passando.
- **Checagens não feitas:** nenhuma.
- **Ficou para depois:** quem recebe a solicitação do "Outros" e busca por categoria pai (estacionamento). A checagem manual deixou no Mongo de dev 2 usuários de teste (`checagem*@exemplo.com`), 1 serviço e 1 solicitação; somem com `docker compose down -v` + `npm run seed`.
- **Commits entregues:**

```text
feat(categoria): Exige subcategoria no serviço e na solicitação

- Categoria.ehSubcategoria(): só a categoria com pai é folha;
- cadastrar e atualizar serviço e cadastrar solicitação recusam
  categoria pai com 422, antes de gravar;
- Swagger com o exemplo do 422 nas três rotas.

Task: 2026-11-30-exigir-subcategoria.md
```

Arquivos:
- `api/src/domain/entities/categoria/categoria.entity.ts`
- `api/src/domain/use-cases/servico/cadastrar-servico/cadastrar-servico.use-case.ts`
- `api/src/domain/use-cases/servico/cadastrar-servico/cadastrar-servico.use-case.unit.spec.ts`
- `api/src/domain/use-cases/servico/atualizar-servico/atualizar-servico.use-case.ts`
- `api/src/domain/use-cases/servico/atualizar-servico/atualizar-servico.use-case.unit.spec.ts`
- `api/src/domain/use-cases/solicitacao/cadastrar-solicitacao/cadastrar-solicitacao.use-case.ts`
- `api/src/domain/use-cases/solicitacao/cadastrar-solicitacao/cadastrar-solicitacao.use-case.unit.spec.ts`
- `api/src/http/routes/servico/servico.routes.ts`
- `api/src/http/routes/solicitacao/solicitacao.routes.ts`

```text
docs(categoria): Fecha a task de exigir subcategoria

Task: 2026-11-30-exigir-subcategoria.md
```

Arquivos:
- `.agents/docs/tasks/done/2026-11-30-exigir-subcategoria.md`
