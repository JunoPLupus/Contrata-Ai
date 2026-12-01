# Task: Semear as categorias no banco de desenvolvimento

- **Status:** `concluída`
- **Criado em:** 2026-11-30
- **Atualizado em:** 2026-11-30 — concluída (aprovada pelo Juno)
- **Tipo:** `feat`
- **Alcance:** `só API`
- **Modo:** `agente implementa, Juno revisa`
- **Spec:** não se aplica
- **Bloqueada por:** não se aplica
- **Branch:** `feat/juno/seed-categorias`

## 1. Contexto e critérios

### Problema

O banco de dev não tem categorias e não há script para criá-las; sem elas o front não funciona com a API real.

### Objetivo

`npm run seed` (em `api/`) cria ou atualiza a lista fixa de categorias em 2 níveis (pai → subcategoria, com `Outros` em cada pai).

### Referências

Item 6 das notas (2 níveis, folha, "outros"); `api/src/infra/models/categoria/categoria.model.ts`; `docker-compose.yml`.

### CA-01: Seed cria pais e subcategorias ligadas

- **Dado** a coleção `categorias` vazia
- **Quando** o seed roda
- **Então** existem os 9 pais sem `categoria_pai_id`, e cada subcategoria da lista (inclusive cada `Outros`) aponta para o seu pai

### CA-02: Rodar de novo não duplica nem apaga

- **Dado** a coleção com as categorias do seed e uma categoria fora da lista
- **Quando** o seed roda outra vez
- **Então** cada categoria da lista existe uma vez, com o mesmo `_id` de antes, e a categoria fora da lista continua lá

## 2. O que fazer nesta tarefa

### Fica fora

- Rename `categoria_pai_id` → `id_categoria_pai` e validação de folha (item 6): task própria.
- Seed de outras coleções; rota de cadastro de categoria.

### Decisões

- Lista de 9 pais da rodada (Reformas e construção, Manutenção e reparos, Limpeza e conservação, Beleza e bem-estar, Aulas e reforço, Tecnologia, Eventos, Transporte e mudança, Pets) — descartada: lista do Juno (a proposta cobre a demo) — rodada de 2026-11-30.
- Subcategoria genérica com nome `Outros` em cada pai, distinguida pelo pai — descartada: `<Pai>: outros` (repete o pai que o select já mostra) — rodada de 2026-11-30.
- Upsert por (nome, pai), sem apagar nada; remover da lista não apaga do banco — descartadas: apagar e recriar sempre (troca os ids e quebra referências) e inserir só se vazia (não acrescenta itens novos) — rodada de 2026-11-30, revista no mesmo dia.
- Lógica em função testável (`semearCategorias`) separada do script que conecta pelo `MONGODB_URI` — descartada: script único (não testável sem banco real) — padrão do agente, 2026-11-30.

### Em aberto

nada

### Passos

1. `categorias.seed.ts`: lista (pai → nomes das subcategorias) e `semearCategorias()` usando o `CategoriaModel` (upsert dos pais por nome sem pai, depois das filhas por nome + `categoria_pai_id`).
2. `seed-categorias.ts`: `dotenv`, conecta, chama, mostra a contagem, desconecta (exit 1 em erro).
3. Script `seed` no `package.json`; uma linha no README sobre rodar o seed.
4. Teste de integração (CA-01, CA-02) e rodar contra o MongoDB do `docker-compose`.

### Ler antes de começar

- `api/src/infra/models/categoria/categoria.model.ts`
- `api/src/infra/repositories/categoria/categoria-mongodb.integration.spec.ts`
- `api/src/server.ts`

### Arquivos previstos

- criados: `api/src/infra/seed/categorias.seed.ts`, `api/src/infra/seed/seed-categorias.ts`, `api/src/infra/seed/categorias.seed.integration.spec.ts`
- alterados: `api/package.json`, `README.md`

### Não deve mudar

- `CategoriaModel` (schema e nome dos campos), rotas e DTOs de categoria.

Precisou alterar um arquivo fora dos previstos, uma dependência, um schema ou um contrato da API?
Pare e avise antes: isso é mudança de escopo e precisa ser aprovada (e registrada nesta task).

### Impacto

- **Contrato da API:** não
- **Banco:** sim — o seed cria ou atualiza documentos da coleção `categorias` do banco apontado pelo `MONGODB_URI`, sem apagar
- **Front:** não (passa a ter categorias para listar)
- **Permissões e segurança:** não
- **Testes existentes que mudam de propósito:** não (procurei por `CategoriaModel` nos `.spec.ts`: só o teste do repositório, que não muda)
- **Documentação:** sim — README ganha o comando do seed

Teste que quebrar e não estiver no eixo de testes é regressão até prova em contrário.

## 3. Como validar o que foi feito

**Antes de começar:** rode as suítes que a task afeta (lista abaixo) e anote o resultado no
Andamento. Assim, o que já estava quebrado não se confunde com o que a task quebrou.

| Critério | Teste que prova |
|---|---|
| CA-01 | `categorias.seed.integration.spec.ts` — "deve criar os pais e as subcategorias ligadas ao seu pai (CA-01)" |
| CA-02 | `categorias.seed.integration.spec.ts` — "deve manter os ids sem duplicar nem apagar ao rodar de novo (CA-02)" |

Comandos (em `api/`):

- `rtk npx tsc --noEmit`
- `rtk npm run test:integration -- --runInBand`
- **Mutação manual:** inserir sem upsert (duplica); inserir as filhas sem `categoria_pai_id`; trocar o pai de um `Outros`.
- **Checagem manual:** `docker compose up -d`, `npm run seed` duas vezes e `GET /categorias` mostra os 9 pais com as filhas.

A task só está concluída com todos os comandos passando e a evidência registrada no fechamento.
"Terminei" sem evidência não conta: se uma checagem não pôde ser feita, diga qual e por quê.

## 4. Andamento

- 2026-11-30 — iniciar: aprovada pelo Juno; branch `feat/juno/seed-categorias` criada a partir da `main` no commit de base `5c1d914f`.
- 2026-11-30 — base de achados da governança (1):

```text
.agents/skills/spec/SKILL.md [AVISO] governanca.skill-pendente pendência: skill 'adr' citada, ainda não existe
```
- 2026-11-30 — antes: `tsc` ok; suítes de categoria 5/17 passando (Docker `node:22`, sem Node na máquina).
- 2026-11-30 — implementado o seed (upsert por nome + pai), o script `npm run seed` e o teste de integração.
- 2026-11-30 — mutação manual: 5 mutantes, 4 mortos e 1 equivalente (detalhes no fechamento).
- 2026-11-30 — checagem manual: `docker compose up -d`, `npm run seed` duas vezes (54 documentos nas duas rodadas, 9 pais e 9 `Outros`), `GET /contrataai-api/categorias` com os 9 pais e as filhas.
- 2026-11-30 — encerrada: aprovada pelo Juno; governança sem erro novo (1 antigos).

## 5. Fechamento

- **O que foi feito:** `semearCategorias()` faz o upsert dos 9 pais e das 45 subcategorias por (nome, pai), sem apagar nada; `npm run seed` roda o seed no banco do `MONGODB_URI`.
- **Arquivos alterados:** os 5 previstos (`categorias.seed.ts`, `seed-categorias.ts`, `categorias.seed.integration.spec.ts`, `api/package.json`, `README.md`); nenhum fora da lista.
- **Decisões tomadas no caminho:** o script usa `process.exitCode = 1` e desconecta no `finally`, em vez de `process.exit(1)`, para não cortar a desconexão.
- **Testes antes de começar:** `tsc` ok; suítes de categoria 5 suítes / 17 testes passando.
- **Testes no fim:** `tsc` ok; unitários 81 suítes / 440 testes; integração (`--runInBand`) 10 suítes / 107 testes, com o seed incluído. Mutação: 5 mutantes, 4 mortos — filhas com `create` em vez de upsert (CA-02), pais com `create` (CA-02), `Outros` todos no primeiro pai (CA-01 e CA-02), filhas sem o pai no filtro (CA-01 e CA-02); 1 equivalente: tirar o `categoria_pai_id` só do `$setOnInsert` (o upsert já copia do filtro os campos de igualdade).
- **Evidência por critério:** CA-01 → teste "deve criar os pais e as subcategorias ligadas ao seu pai (CA-01)" passando; CA-02 → teste "deve manter os ids sem duplicar nem apagar ao rodar de novo (CA-02)" passando.
- **Checagens não feitas:** nenhuma.
- **Ficou para depois:** rename `categoria_pai_id` → `id_categoria_pai` e validação de folha (item 6), task própria; o seed não remove categorias que saírem da lista (de propósito).
- **Commits entregues:**

```text
feat(categoria): Adiciona o seed das categorias

- cria a lista fixa de 9 categorias pai com as subcategorias e um "Outros" em cada;
- faz upsert por nome e pai, sem apagar nem trocar ids;
- adiciona o script npm run seed.

Task: 2026-11-30-seed-categorias.md
```

Arquivos:
- `api/src/infra/seed/categorias.seed.ts`
- `api/src/infra/seed/seed-categorias.ts`
- `api/src/infra/seed/categorias.seed.integration.spec.ts`
- `api/package.json`

```text
docs(categoria): Fecha a task do seed de categorias

- documenta o npm run seed no README.

Task: 2026-11-30-seed-categorias.md
```

Arquivos:
- `README.md`
- `.agents/docs/tasks/done/2026-11-30-seed-categorias.md`
