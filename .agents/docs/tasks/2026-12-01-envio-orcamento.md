# Task: Envio do orçamento no contrato da API

- **Status:** `aberta`
- **Criado em:** 2026-12-01
- **Atualizado em:** 2026-12-01 — criação
- **Tipo:** `fix`
- **Alcance:** `só front`
- **Modo:** `agente implementa, Juno revisa`
- **Spec:** não se aplica
- **Bloqueada por:** não se aplica
- **Branch:** `fix/juno/envio-orcamento`

## 1. Contexto e critérios

### Problema

O prestador não consegue enviar orçamento pela tela. `orcamentos.service.ts` manda `id_solicitacao`, `valor` e `prazo_dias`, e a API exige `idSolicitacao`, `valorEstimado` (mínimo 1) e `prazoEstimadoHoras` (inteiro, mínimo 1, sem valor padrão). A coluna da solicitação é um mock vazio (localização, período, fotos, tags, "#001"), o campo "Observações" não é salvo (a API aceita `descricao` no orçamento), e a tela tem elementos inventados: chips de data de início, "Salvar rascunho", um breadcrumb que não funciona e um selo de pagamento "ServiFlow" (o pagamento fica fora da plataforma). O erro do envio não aparece e os campos ficam colados.

### Objetivo

Na tela "Fazer orçamento", o prestador vê a solicitação real, informa valor, prazo (número + unidade, horas ou dias) e, se quiser, observações, e envia no contrato da API; depois volta para "Pedidos".

### Referências

Achados do front para a demo de 2026-12-02 (item 3); rodada de 2026-12-01 (preparar a demo: 5A e 6A; desta task: Q1 a Q5 e a segunda rodada, Q1 a Q3); `OrcamentoCadastroRequest` no Swagger; task `2026-12-01-hub-prestador-dados-reais.md` (pipe `prazoHoras` e textos "Fazer orçamento").

### CA-01: Solicitação real na tela

- **Dado** a tela aberta com `?idSolicitacao=<id>` e `GET /solicitacoes/<id>` respondendo
- **Quando** a tela carrega
- **Então** aparecem a descrição e a data da solicitação, sem localização, período, fotos, tags nem "#001"

### CA-02: Envio no contrato da API

- **Dado** valor, prazo e observações preenchidos
- **Quando** o prestador clica em "Enviar orçamento"
- **Então** o `POST /orcamentos` leva `idSolicitacao`, `valorEstimado`, `prazoEstimadoHoras` e `descricao` (as observações), sem `id_solicitacao`, `valor` nem `prazo_dias`, e a tela vai para `/prestador/hub`
- **E** sem observações, o corpo não leva `descricao`

### CA-03: Prazo em horas ou dias

- **Dado** o prazo com a unidade "dias" marcada por padrão
- **Quando** o prestador informa 3 dias, ou troca para "horas" e informa 5
- **Então** o envio leva `prazoEstimadoHoras` 72 ou 5, e a tela mostra o total legível ("3 dias", "5 h")

### CA-04: Validação dos campos

- **Dado** o formulário
- **Quando** o valor fica vazio ou abaixo de 1, o prazo vazio, abaixo de 1 ou com fração, ou as observações têm de 1 a 4 caracteres ou mais de 500
- **Então** o envio é barrado e a tela mostra o erro do campo

### CA-05: Erro do envio na tela

- **Dado** o formulário válido
- **Quando** o `POST /orcamentos` responde erro com `message` (ex.: 422 "Só é possível enviar orçamento para solicitações com status 'aberta'.")
- **Então** a tela mostra essa mensagem; sem `message`, mostra "Erro ao enviar orçamento. Tente novamente."

### CA-06: Tela só com o que existe

- **Dado** a tela carregada
- **Quando** o prestador olha
- **Então** o título é "Fazer orçamento" e há um "Voltar para Pedidos", sem breadcrumb, chips de data de início, "Salvar rascunho" nem o selo "ServiFlow"

## 2. O que fazer nesta tarefa

### Fica fora

- Editar o orçamento depois de enviado e a tela de orçamentos enviados (spec do redesenho).
- Data prevista de início (pertence ao contrato, depois do aceite).
- Mudar a API (contrato, rotas, Swagger).
- Padrão de navegação e breadcrumb do app (spec do redesenho).
- Nome melhor para "Observações e Detalhes" (fica para depois).

### Decisões

- Prazo: um campo numérico inteiro com seletor de unidade (horas ou dias); o front converte para horas (dias × 24) e mostra o total com o pipe `prazoHoras` — descartadas: só horas (obras exigiriam conta), só dias (serviço de 2 h vira 1 dia) e dois campos — rodada de 2026-12-01 (Q1, opção do Juno).
- Unidade marcada por padrão: dias — descartadas: horas e nenhuma (bloquearia o envio) — segunda rodada (Q3 A).
- "Observações e Detalhes (opcional)" envia o `descricao` do orçamento, validado de 5 a 500 caracteres — descartadas: "O que está incluso" (limita o texto ao que está incluso; o Juno quer espaço para valores, prazos, garantia e condições) e tirar o campo — segunda rodada (Q1, rótulo atual mantido pelo Juno).
- A coluna da solicitação mostra descrição e data de `GET /solicitacoes/:id` — descartada: tirar a coluna (orçar sem ver o pedido) — Q3 A.
- Saem os chips de data de início, "Salvar rascunho", o selo "ServiFlow" e o breadcrumb; entra "Voltar para Pedidos" — descartadas: manter os chips e o rascunho como enfeite e consertar o breadcrumb (só esta tela teria um, antes do padrão da spec do redesenho) — Q4 A e segunda rodada (Q2 A).
- Título "Fazer orçamento" e botão "Enviar orçamento", subtítulo "Proponha um valor e um prazo para o pedido." — descartada: manter "Gerar Orçamento" — Q5 A.
- Espaço de 1,5rem entre os campos, como na tela de solicitar orçamento — pedido do Juno na rodada.
- Estado em signals, porque o app é zoneless — rodada da demo (5A).

### Em aberto

nada

### Passos

1. `orcamentos.service.ts`: `criar()` com o corpo de `OrcamentoCadastroRequest` e o tipo `Orcamento` na resposta.
2. Componente: lê `idSolicitacao` da rota, carrega a solicitação em signal (com erro de carga), form com `valorEstimado`, `prazo`, `unidadePrazo` (padrão dias) e `observacoes`; `prazoEmHoras` como `computed`; envio no contrato; erro da API em signal.
3. Template: coluna com descrição e data; campos de valor, prazo (número + seletor) com o total legível, observações; erro do envio; "Voltar para Pedidos"; sem breadcrumb, chips, rascunho e selo.
4. `.scss`: espaço entre os campos; tira os estilos que ficaram sem uso.
5. `gerar-orcamento.component.spec.ts` com a API simulada (`HttpTestingController`), sem `detectChanges()` manual.
6. Checagem manual no navegador: o prestador do `seed:demo` envia um orçamento para o pedido criado pela cliente e o hub passa a mostrar "Orçamento enviado".

### Ler antes de começar

- `web/src/app/features/prestador/gerar-orcamento/gerar-orcamento.component.ts`
- `web/src/app/features/prestador/gerar-orcamento/gerar-orcamento.component.html`
- `web/src/app/features/prestador/gerar-orcamento/gerar-orcamento.component.scss`
- `web/src/app/core/services/orcamentos.service.ts`
- `web/src/app/shared/pipes/prazo-horas.pipe.ts`
- `web/src/app/features/prestador/hub/hub-prestador.component.spec.ts`
- `api/src/http/docs/swagger.config.ts`

### Arquivos previstos

- criados: `web/src/app/features/prestador/gerar-orcamento/gerar-orcamento.component.spec.ts`
- alterados: `gerar-orcamento.component.ts`, `gerar-orcamento.component.html`, `gerar-orcamento.component.scss`, `web/src/app/core/services/orcamentos.service.ts`

### Não deve mudar

- A API (rotas, DTOs, Swagger); o hub do prestador e a navegação dele para `/prestador/gerar-orcamento?idSolicitacao=<id>`; o pipe `prazoHoras`; `orcamento.model.ts`.

Precisou alterar um arquivo fora dos previstos, uma dependência, um schema ou um contrato da API?
Pare e avise antes: isso é mudança de escopo e precisa ser aprovada (e registrada nesta task).

### Impacto

- **Contrato da API:** não
- **Banco:** não
- **Front:** sim — tela "Fazer orçamento" com a solicitação real, prazo em horas ou dias, observações salvas e envio no contrato da API
- **Permissões e segurança:** não
- **Testes existentes que mudam de propósito:** não (procurei `gerar-orcamento` e `orcamentos.service` nos `.spec.ts`: nenhum; o teste do hub só confere a navegação até esta tela)
- **Documentação:** não

Teste que quebrar e não estiver no eixo de testes é regressão até prova em contrário.

## 3. Como validar o que foi feito

**Antes de começar:** rode as suítes que a task afeta (lista abaixo) e anote o resultado no
Andamento. Assim, o que já estava quebrado não se confunde com o que a task quebrou.

| Critério | Teste que prova |
|---|---|
| CA-01 | `gerar-orcamento.component.spec.ts` — "deve mostrar a descrição e a data da solicitação (CA-01)" |
| CA-02 | `gerar-orcamento.component.spec.ts` — "deve enviar no contrato da API e voltar para Pedidos (CA-02)" |
| CA-03 | `gerar-orcamento.component.spec.ts` — "deve converter o prazo em dias ou horas para horas (CA-03)" |
| CA-04 | `gerar-orcamento.component.spec.ts` — "deve barrar valor, prazo e observações inválidos (CA-04)" |
| CA-05 | `gerar-orcamento.component.spec.ts` — "deve mostrar a mensagem da API quando o envio falha (CA-05)" |
| CA-06 | `gerar-orcamento.component.spec.ts` — "deve mostrar só o que existe na tela (CA-06)" |

Comandos (em `web/`, Docker `node:22`):

- `rtk npx ng test --watch=false`
- `rtk npx ng build`
- **Mutação manual:** corpo com os nomes antigos; dias sem multiplicar por 24; unidade padrão horas; `descricao` vazia enviada; prazo com fração aceito; solicitação em campo comum (sem signal); ignorar a `message` da API.
- **Checagem manual:** com o prestador do `seed:demo`, abrir o pedido criado pela cliente, ver a descrição real, enviar 3 dias com observações, voltar para "Pedidos" e ver "Orçamento enviado"; conferir no Mongo `prazo_estimado_horas: 72`.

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
