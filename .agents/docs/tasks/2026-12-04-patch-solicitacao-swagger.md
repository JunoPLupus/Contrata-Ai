# Task: PATCH /solicitacoes/{id} de volta ao Swagger

- **Status:** `aberta`
- **Criado em:** 2026-12-04
- **Atualizado em:** 2026-12-04 — criação
- **Tipo:** `fix`
- **Alcance:** `só API`
- **Modo:** `agente implementa, Juno revisa`
- **Spec:** não se aplica
- **Bloqueada por:** não se aplica
- **Branch:** `fix/juno/patch-solicitacao-swagger`

## 1. Contexto e critérios

### Problema

`PATCH /solicitacoes/{id}` não aparece no Swagger. A `description` do bloco `@openapi` dele
(`solicitacao.routes.ts:195`) é um valor YAML sem aspas que contém `` (`status: 'cancelada'`) ``: o `: `
no meio do texto vira uma chave, o YAML quebra e o swagger-jsdoc descarta o bloco inteiro. O erro só
aparece no log da API (`YAMLSemanticError`); a rota funciona, mas some da documentação. Veio do commit
`1d3f22ad` (#72) e passou pelo CI porque nenhum teste olha a especificação do Swagger. Foi visto na checagem
manual da task 19 e de novo na da task 20 da spec do fluxo principal da demo, quando o Juno precisou
cancelar um pedido por `curl`.

### Objetivo

O `PATCH /solicitacoes/{id}` volta ao Swagger com a mesma descrição, e um teste unitário passa a quebrar o
CI quando qualquer bloco `@openapi` dos arquivos de rotas tiver YAML inválido.

### Referências

- `api/src/http/routes/solicitacao/solicitacao.routes.ts:195` (a descrição quebrada) e
  `api/src/http/routes/usuario/cliente/cliente.routes.ts:116` (descrição em bloco `>`, o padrão vigente).
- `api/src/http/docs/swagger.config.ts` (`swaggerSpec`, montado pelo `swaggerJSDoc`).
- swagger-jsdoc 6.3.0, opção `failOnErrors` (`node_modules/swagger-jsdoc/src/specification.js`): com ela,
  o erro de YAML lança `Error` com o relatório em vez de só avisar no log.
- Levantamento de 2026-12-04: das 55 rotas registradas nos routers, só esta falta no Swagger (comparação
  com o `/contrataai-api/docs.json` do `contrataai-api-dev`); nenhuma outra descrição tem o mesmo padrão.

### CA-01: o PATCH da solicitação aparece na documentação

- **Dado** a especificação OpenAPI montada a partir dos arquivos de rotas
- **Quando** ela é gerada (como na subida da API)
- **Então** `/solicitacoes/{id}` tem a operação `patch`, com o resumo "Atualiza uma solicitação"
- **E** o `get` do mesmo caminho continua lá

### CA-02: YAML inválido num bloco `@openapi` quebra o teste

- **Dado** um bloco `@openapi` com YAML inválido em qualquer arquivo de rotas
- **Quando** os testes unitários rodam
- **Então** o teste da documentação falha com o relatório do swagger-jsdoc (arquivo e erro)

## 2. O que fazer nesta tarefa

### Fica fora

- Ligar `failOnErrors` na subida da API: um erro de documentação derrubaria a API em produção (Q1, C).
- Teste que compara as rotas dos routers com as do Swagger (rota nova sem `@openapi`): importa os routers e o
  `container` (Q1, D).
- Reescrever outras descrições ou mudar o texto desta: só a forma do YAML muda.
- Regra escrita num guia sobre descrições do Swagger: não há guia de Swagger hoje; o teste é a cerca.

### Decisões

- **Teste unitário com `failOnErrors: true`, além do conserto** — descartadas: só o conserto, com um teste do
  PATCH (não pega o próximo erro em outra rota); `failOnErrors` também na subida da API (um erro de
  documentação derruba a API); comparar rotas dos routers com o Swagger (teste pesado e frágil) — rodada da
  abertura, Q1, 2026-12-04.
- **Descrição em bloco `>`**, com o mesmo texto, como em `cliente.routes.ts:116` — descartadas: aspas
  (o texto tem aspas simples e crases, fácil de quebrar de novo); trocar o texto para tirar o `: ` (muda a
  documentação sem necessidade) — padrão vigente.
- **O `swagger.config.ts` exporta as opções do `swaggerJSDoc`** (`definition` e `apis`) num objeto, usado
  pelo `swaggerSpec` e pelo teste, que acrescenta `failOnErrors: true`; o `swaggerSpec` continua sem
  `failOnErrors` — descartada: o teste repetir o glob dos arquivos de rotas (as duas cópias divergem) —
  proposta desta task.

### Em aberto

nada

### Passos

1. Rodar o `tsc` e os unitários e anotar no Andamento (base).
2. Teste `swagger.config.unit.spec.ts` com os dois critérios; ver os dois falharem no código de hoje.
3. `swagger.config.ts`: exportar as opções; `swaggerSpec` montado a partir delas.
4. `solicitacao.routes.ts`: descrição do PATCH em bloco `>`.
5. `tsc`, unitários, mutação manual e a checagem no Swagger.

### Ler antes de começar

- `api/src/http/docs/swagger.config.ts` (início, com o glob, e o fim, com o `swaggerSpec`)
- `api/src/http/routes/solicitacao/solicitacao.routes.ts` (bloco do `PATCH /solicitacoes/{id}`)
- `api/src/http/routes/usuario/cliente/cliente.routes.ts` (descrição em bloco `>`)
- `.agents/docs/guides/testing.md`

### Arquivos previstos

- Criado: `api/src/http/docs/swagger.config.unit.spec.ts`.
- Alterados: `api/src/http/docs/swagger.config.ts`; `api/src/http/routes/solicitacao/solicitacao.routes.ts`
  (só a `description` do PATCH); esta task.

### Não deve mudar

- O comportamento de `PATCH /solicitacoes/:id` (controller, use-case, validações): só a documentação.
- O `swaggerSpec` continua montado sem `failOnErrors` (a API sobe como hoje) e o `ROTA_DOCS`.
- Os outros blocos `@openapi` e o `app.ts`.
- `api/docs/Rotas.md` (a rota já está lá, certa).

Precisou alterar um arquivo fora dos previstos, uma dependência, um schema ou um contrato da API?
Pare e avise antes: isso é mudança de escopo e precisa ser aprovada (e registrada nesta task).

### Impacto

- **Contrato da API:** não — a rota não muda; só a documentação dela volta ao Swagger.
- **Banco:** não.
- **Front:** não.
- **Permissões e segurança:** não.
- **Testes existentes que mudam de propósito:** não — procurado por "swagger" e "swaggerSpec" nos `.spec.ts`:
  nenhum teste usa a especificação hoje.
- **Documentação:** sim — o Swagger volta a mostrar o `PATCH /solicitacoes/{id}`.

Teste que quebrar e não estiver no eixo de testes é regressão até prova em contrário.

## 3. Como validar o que foi feito

**Antes de começar:** rode as suítes abaixo e anote o resultado no Andamento.

| Critério | Teste que prova |
|---|---|
| CA-01 | `swagger.config.unit.spec.ts` — "deve documentar o PATCH da solicitação (CA-01)" |
| CA-02 | `swagger.config.unit.spec.ts` — "deve montar a documentação sem erro de YAML nos arquivos de rotas (CA-02)" |

Os dois falham no código de hoje (o PATCH está fora da especificação, e o YAML dele é inválido); rodar o
teste antes do conserto e registrar a falha no Andamento.

Comandos (Docker `node:22`, da raiz do projeto):

- `rtk docker run --rm -v "$PWD/api":/app -w /app node:22 npx tsc --noEmit`
- `rtk docker run --rm -v "$PWD/api":/app -w /app node:22 npm run test:unit`
- Integração: não roda; nenhum repositório muda.
- **Mutação manual:** voltar a descrição antiga do PATCH (CA-01 e CA-02 devem falhar); pôr um `: ` sem aspas
  na `description` de uma rota de outro arquivo, ex. `servico.routes.ts` (CA-02 deve falhar); 2 mutantes,
  todos devem ser detectados.
- **Checagem manual** (do Juno): reiniciar o `contrataai-api-dev` (ele roda `ts-node` e não recarrega),
  abrir o Swagger em `http://localhost:3000/contrataai-api/docs`, ver o `PATCH /solicitacoes/{id}` em
  "Solicitações" com a descrição do cancelamento, e o log da subida sem `YAMLSemanticError`.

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
