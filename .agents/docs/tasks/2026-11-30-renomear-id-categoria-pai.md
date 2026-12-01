# Task: Renomear o campo da categoria pai para id_categoria_pai

- **Status:** `aberta`
- **Criado em:** 2026-11-30
- **Atualizado em:** 2026-11-30 — criação
- **Tipo:** `refactor`
- **Alcance:** `só API`
- **Modo:** `agente implementa, Juno revisa`
- **Spec:** não se aplica
- **Bloqueada por:** não se aplica
- **Branch:** `refactor/juno/renomear-id-categoria-pai`

## 1. Contexto e critérios

### Problema

A categoria guarda o pai em `categoria_pai_id` / `categoriaPaiId`, fora do padrão `id_*` / `id*` da API (item 6 das notas).

### Objetivo

O campo passa a se chamar `id_categoria_pai` no banco e `idCategoriaPai` no domínio e no JSON, em todas as camadas.

### Referências

Item 6 das notas do Juno; task `2026-11-30-seed-categorias.md` (o seed grava o campo).

### CA-01: Detalhe da categoria responde idCategoriaPai

- **Dado** uma subcategoria com pai
- **Quando** `GET /categorias/:id` é chamado
- **Então** a resposta traz `idCategoriaPai` com o id do pai, e não traz `categoriaPaiId`

### CA-02: Repositório grava e busca por id_categoria_pai

- **Dado** uma subcategoria salva pelo mapper do repositório
- **Quando** o documento é lido no banco e `buscarPorIdCategoriaPai` busca pelo pai
- **Então** o documento tem `id_categoria_pai` (sem `categoria_pai_id`) e a busca devolve a subcategoria

### CA-03: Seed grava id_categoria_pai

- **Dado** a coleção vazia
- **Quando** o seed roda
- **Então** cada subcategoria tem `id_categoria_pai` e nenhum documento tem `categoria_pai_id`

## 2. O que fazer nesta tarefa

### Fica fora

- Validação de folha em serviço e solicitação: task própria.
- Script de migração dos dados antigos.
- Rotas (caminhos) de categoria e o JSON de `GET /categorias` e `GET /categorias/subcategorias/:id`.

### Decisões

- Só o rename; a validação de folha vai para outra task — descartada: as duas juntas (duas responsabilidades, revisão pesada) — rodada de 2026-11-30.
- Nome novo em todas as camadas (`id_categoria_pai`, `idCategoriaPai`, `buscarPorIdCategoriaPai`, pasta `buscar-categorias-por-id-categoria-pai`) — descartada: só o banco (nome diferente por camada) — rodada de 2026-11-30.
- Dados de dev: apagar a coleção `categorias` e rodar o seed de novo — descartada: migração com `$rename` (código de uso único) — rodada de 2026-11-30.

### Em aberto

nada

### Passos

1. Domínio: props, entidade, factory, interface do repositório, use-case e pasta renomeados (`BuscarCategoriasPorIdCategoriaPaiUseCase`).
2. Infra: model, mapper e repositório; seed.
3. HTTP: DTO de detalhe, mapper, controller, container, Swagger (schema e descrição da rota).
4. Testes e mother acompanham o nome novo; asserções dos CAs.
5. Dev: apagar a coleção `categorias`, `npm run seed` e conferir `GET /categorias/:id`.

### Ler antes de começar

- `api/src/infra/models/categoria/categoria.model.ts`
- `api/src/infra/repositories/categoria/categoria.mapper.ts`
- `api/src/http/mappers/categoria/categoria.mapper.ts`
- `api/src/infra/seed/categorias.seed.ts`

### Arquivos previstos

- domínio: `entities/categoria/categoria.props.ts`, `categoria.entity.ts`, `factories/categoria.factory.ts`, `repositories/categoria.repository.ts`, `use-cases/categoria/buscar-categorias-por-categoria-pai-id/` → `buscar-categorias-por-id-categoria-pai/` (use-case e teste)
- infra: `models/categoria/categoria.model.ts`, `repositories/categoria/categoria.mapper.ts`, `categoria-mongodb.repository.impl.ts`, `categoria-mongodb.integration.spec.ts`, `seed/categorias.seed.ts`, `seed/categorias.seed.integration.spec.ts`
- http: `dto/categoria/categoria-detalhe-resposta.dto.ts`, `mappers/categoria/categoria.mapper.ts`, `controllers/categoria/categoria.controller.ts`, `categoria.controller.unit.spec.ts`, `routes/categoria/categoria.routes.ts`, `docs/swagger.config.ts`
- outros: `shared/container.ts`, `test-helpers/categoria.mother.ts` (todos sob `api/src/`)

### Não deve mudar

- Caminhos das rotas de categoria; respostas de `GET /categorias` e `GET /categorias/subcategorias/:id`.
- Use-cases de serviço e solicitação (`idCategoria` continua igual).

Precisou alterar um arquivo fora dos previstos, uma dependência, um schema ou um contrato da API?
Pare e avise antes: isso é mudança de escopo e precisa ser aprovada (e registrada nesta task).

### Impacto

- **Contrato da API:** sim — `GET /categorias/:id` troca `categoriaPaiId` por `idCategoriaPai` (o front não usa o campo: nenhuma ocorrência em `web/src`)
- **Banco:** sim — campo `categoria_pai_id` vira `id_categoria_pai`; dados de dev recriados pelo seed
- **Front:** não
- **Permissões e segurança:** não
- **Testes existentes que mudam de propósito:** sim — controller ("deve retornar 200 com a categoria encontrada incluindo categoriaPaiId"), integração do repositório, use-case de subcategorias e seed passam a usar o nome novo
- **Documentação:** sim — Swagger (`CategoriaDetalheResposta` e descrição de `GET /categorias/{id}`)

Teste que quebrar e não estiver no eixo de testes é regressão até prova em contrário.

## 3. Como validar o que foi feito

**Antes de começar:** rode as suítes que a task afeta (lista abaixo) e anote o resultado no
Andamento. Assim, o que já estava quebrado não se confunde com o que a task quebrou.

| Critério | Teste que prova |
|---|---|
| CA-01 | `categoria.controller.unit.spec.ts` — "deve retornar 200 com a categoria encontrada incluindo idCategoriaPai (CA-01)" |
| CA-02 | `categoria-mongodb.integration.spec.ts` — "deve gravar id_categoria_pai e buscar as filhas por ele (CA-02)" |
| CA-03 | `categorias.seed.integration.spec.ts` — "deve gravar id_categoria_pai nas subcategorias (CA-03)" |

Comandos (em `api/`, Docker `node:22`):

- `rtk npx tsc --noEmit`
- `rtk npm run test:unit`
- `rtk npm run test:integration -- --runInBand`
- `rtk grep -rn "categoria_pai_id\|categoriaPaiId\|CategoriaPaiId\|categoria-pai-id" api/src` sem resultado
- **Mutação manual:** mapper do repositório gravando `categoria_pai_id`; mapper HTTP sem `idCategoriaPai`; seed gravando o nome antigo.
- **Checagem manual:** apagar a coleção `categorias` no Mongo de dev, `npm run seed` e `GET /contrataai-api/categorias/:id` de uma subcategoria.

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
