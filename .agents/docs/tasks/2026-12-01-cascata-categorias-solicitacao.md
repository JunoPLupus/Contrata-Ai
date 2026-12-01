# Task: Cascata de categorias na tela de solicitar orçamento

- **Status:** `aberta`
- **Criado em:** 2026-12-01
- **Atualizado em:** 2026-12-01 — criação
- **Tipo:** `fix`
- **Alcance:** `só front`
- **Modo:** `agente implementa, Juno revisa`
- **Spec:** não se aplica
- **Bloqueada por:** não se aplica
- **Branch:** `fix/juno/cascata-categorias-solicitacao`

## 1. Contexto e critérios

### Problema

Não dá para criar solicitação pela tela. O app é zoneless e `solicitar-orcamento.component.ts` grava as categorias e os prestadores em campos comuns dentro do `subscribe`, então a tela não se atualiza e mostra uma lista inventada (Elétrica, Hidráulica…, todas com `_id: ''`). Mesmo renderizando, `GET /categorias` devolve só os 9 pais, com as subcategorias aninhadas, e desde o #71 a API recusa pai no `POST /solicitacoes`.

### Objetivo

A cliente escolhe o pai e depois a subcategoria, vinda da API; o envio manda o id da subcategoria. No modo "Direto", a lista de prestadores da subcategoria aparece na tela. Falhas mostram mensagem útil.

### Referências

Achados do front para a demo de 2026-12-02 (itens 1 e 2); rodada de 2026-12-01 (preparar a demo: 5A e 6A; desta task: Q1 a Q3); task `2026-11-30-exigir-subcategoria.md` (#71).

### CA-01: Categorias em cascata, vindas da API

- **Dado** `GET /categorias` devolvendo pais com `subcategorias: [{ id, nome }]`
- **Quando** a tela abre e a cliente escolhe um pai
- **Então** o select de categoria mostra só os pais da API, e o de subcategoria mostra só as subcategorias do pai escolhido (desabilitado enquanto não há pai)
- **E** trocar o pai limpa a subcategoria escolhida

### CA-02: Envio com a subcategoria

- **Dado** um pai, uma subcategoria e uma descrição válida escolhidos
- **Quando** a cliente envia
- **Então** o `POST /solicitacoes` leva `idCategoria` igual ao id da subcategoria e a tela vai para `/cliente/home`

### CA-03: Falha ao carregar as categorias

- **Dado** `GET /categorias` respondendo com erro
- **Quando** a tela abre
- **Então** aparece "Não foi possível carregar as categorias." e o select não tem nenhuma categoria além do "Selecione…"

### CA-04: Prestadores da subcategoria no modo "Direto"

- **Dado** o modo "Direto" e uma subcategoria escolhida
- **Quando** `GET /prestadores/buscar?idCategoria=<id da subcategoria>` responde
- **Então** os nomes dos prestadores aparecem no select de prestador

### CA-05: Mensagem da API quando o envio falha

- **Dado** o formulário válido
- **Quando** o `POST /solicitacoes` responde erro com `message` (ex.: 422 "Escolha uma subcategoria: as categorias principais só agrupam outras.")
- **Então** a tela mostra essa mensagem; sem `message`, mostra "Erro ao enviar solicitação. Tente novamente."

## 2. O que fazer nesta tarefa

### Fica fora

- Hub do prestador e envio do orçamento (tasks próprias da demo).
- O campo `tipo` que o front manda e a API ignora (não atrapalha).
- Limite de 300 caracteres da descrição no front.
- `app.spec.ts` que já falha (teste gerado pelo Angular; estacionamento).

### Decisões

- Falha ao carregar categorias mostra erro e tira a lista inventada — descartada: manter a lista fixa (o envio falharia com id vazio) — rodada de 2026-12-01 (Q1).
- O modo "Direto" entra nesta task, com os prestadores pela subcategoria — descartada: task separada (a mesma tela seguiria quebrada na demo) — Q2.
- Erro do envio mostra a `message` da API, com a genérica de reserva — descartada: só a genérica (não diz o que corrigir) — Q3.
- Estado em signals (pais, pai escolhido, subcategorias como `computed`, prestadores, erro de carga), porque o app é zoneless — rodada da demo (5A).

### Em aberto

nada

### Passos

1. `categoria.model.ts`: `subcategorias?: { id: string; nome: string }[]` na resposta.
2. Componente: signals no lugar dos campos; control `id_categoria_pai` (só da tela) e `id_categoria` (a subcategoria); trocar o pai zera a subcategoria e o prestador; prestadores carregados pela subcategoria; erro de carga e `message` da API; tira a lista fixa e o `console.log`.
3. Template: select do pai e select da subcategoria (desabilitado sem pai); mensagem de erro de carga.
4. `solicitar-orcamento.component.spec.ts` com a API simulada (`HttpTestingController`), um teste por critério.
5. Checagem manual no navegador com as contas do `seed:demo`.

### Ler antes de começar

- `web/src/app/features/cliente/solicitar-orcamento/solicitar-orcamento.component.ts`
- `web/src/app/features/cliente/solicitar-orcamento/solicitar-orcamento.component.html`
- `web/src/app/core/services/solicitacoes.service.ts`
- `web/src/app/core/models/categoria.model.ts`
- `web/src/app/app.spec.ts`
- `api/src/http/docs/swagger.config.ts`

### Arquivos previstos

- criados: `web/src/app/features/cliente/solicitar-orcamento/solicitar-orcamento.component.spec.ts`
- alterados: `solicitar-orcamento.component.ts`, `solicitar-orcamento.component.html` (e `.scss` só se o select desabilitado precisar de estilo), `web/src/app/core/models/categoria.model.ts`

### Não deve mudar

- A API (rotas, DTOs, Swagger); `solicitacoes.service.ts` (as chamadas já batem com o contrato); as outras telas que usam `Categoria`.

Precisou alterar um arquivo fora dos previstos, uma dependência, um schema ou um contrato da API?
Pare e avise antes: isso é mudança de escopo e precisa ser aprovada (e registrada nesta task).

### Impacto

- **Contrato da API:** não
- **Banco:** não
- **Front:** sim — tela de solicitar orçamento com cascata pai → subcategoria, erro de carga e mensagem da API
- **Permissões e segurança:** não
- **Testes existentes que mudam de propósito:** não (o front só tem o `app.spec.ts`, que não toca nesta tela)
- **Documentação:** não

Teste que quebrar e não estiver no eixo de testes é regressão até prova em contrário.

## 3. Como validar o que foi feito

**Antes de começar:** rode as suítes que a task afeta (lista abaixo) e anote o resultado no
Andamento. Assim, o que já estava quebrado não se confunde com o que a task quebrou.

| Critério | Teste que prova |
|---|---|
| CA-01 | `solicitar-orcamento.component.spec.ts` — "deve mostrar os pais da API e as subcategorias do pai escolhido (CA-01)" |
| CA-02 | `solicitar-orcamento.component.spec.ts` — "deve enviar o id da subcategoria e voltar para a home (CA-02)" |
| CA-03 | `solicitar-orcamento.component.spec.ts` — "deve avisar quando as categorias não carregam (CA-03)" |
| CA-04 | `solicitar-orcamento.component.spec.ts` — "deve listar os prestadores da subcategoria no modo direto (CA-04)" |
| CA-05 | `solicitar-orcamento.component.spec.ts` — "deve mostrar a mensagem da API quando o envio falha (CA-05)" |

Comandos (em `web/`, Docker `node:22`):

- `rtk npx ng test --watch=false`
- `rtk npx ng build`
- **Mutação manual:** subcategorias de todos os pais juntas; trocar o pai sem limpar a subcategoria; enviar o id do pai; categorias gravadas em campo comum (sem signal); ignorar a `message` da API.
- **Checagem manual:** no navegador, com a cliente do `seed:demo`, criar uma solicitação em "Reformas e construção → Pedreiro" e ver o prestador de demo no modo "Direto".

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
