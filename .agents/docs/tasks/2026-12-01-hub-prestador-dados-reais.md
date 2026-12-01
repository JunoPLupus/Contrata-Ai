# Task: Hub do prestador com dados reais

- **Status:** `aberta`
- **Criado em:** 2026-12-01
- **Atualizado em:** 2026-12-01 — criação
- **Tipo:** `fix`
- **Alcance:** `só front`
- **Modo:** `agente implementa, Juno revisa`
- **Spec:** não se aplica
- **Bloqueada por:** não se aplica
- **Branch:** `fix/juno/hub-prestador-dados-reais`

## 1. Contexto e critérios

### Problema

O hub do prestador só mostra os 6 cards "Exemplo". O app é zoneless e `hub-prestador.component.ts` grava solicitações e orçamentos em campos comuns dentro do `subscribe`, então a tela não se atualiza. Além disso, as diretas vêm de `GET /solicitacoes?tipo=direto`, que devolve as solicitações do prestador como cliente; a tabela de orçamentos lê campos que a API não devolve (`valor`, `prazo_dias`, `descricaoServico`, `dataResposta`); e "disponíveis" inclui as solicitações que ele já orçou, com o botão "Gerar orçamento" levando a um envio duplicado.

### Objetivo

O hub mostra as solicitações gerais e as diretas para ele vindas de `GET /solicitacoes/disponiveis`, marca as que ele já orçou e lista os orçamentos enviados com descrição do pedido, valor, prazo legível, data de envio e status com rótulos fiéis à regra.

### Referências

Achados do front para a demo de 2026-12-02 (item 2); rodada de 2026-12-01 (preparar a demo: 5A e 6A; desta task: Q1 a Q5); task `2026-12-01-cascata-categorias-solicitacao.md` (mesmo padrão de signals e de teste).

### CA-01: Gerais e diretas vindas de /disponiveis

- **Dado** `GET /solicitacoes/disponiveis` devolvendo uma solicitação geral (sem `idPrestadorDireto`) e uma direta para ele
- **Quando** o hub abre
- **Então** a geral aparece em "Solicitações disponíveis" e a direta em "Solicitações diretas", sem nenhum card "Exemplo"
- **E** o hub não chama `GET /solicitacoes?tipo=direto`

### CA-02: Seção de diretas vazia

- **Dado** `/disponiveis` sem nenhuma solicitação direta
- **Quando** o hub abre
- **Então** a seção "Solicitações diretas" mostra "Nenhuma solicitação direta para você."

### CA-03: Solicitação já orçada

- **Dado** uma solicitação disponível que tem um orçamento dele em `GET /orcamentos`
- **Quando** o hub abre
- **Então** o card dela mostra "Orçamento enviado" com o botão desabilitado, e as outras continuam com "Gerar orçamento" levando a `/prestador/gerar-orcamento?idSolicitacao=<id>`

### CA-04: Tabela de orçamentos com os campos da API

- **Dado** `GET /orcamentos` devolvendo orçamentos nos status `pendente`, `aceito`, `encerrado` e `cancelado`, e `GET /solicitacoes/:id` devolvendo a solicitação de cada um
- **Quando** o hub abre
- **Então** cada linha mostra a descrição da solicitação, `valorEstimado` em reais, o prazo legível, a data de envio (`dataCriacao`) e o status "Pendente", "Aceito", "Não escolhido" ou "Cancelado"

### CA-05: Prazo legível

- **Dado** um prazo em horas
- **Quando** ele é mostrado
- **Então** abaixo de 24 h sai "N h" (ex.: "8 h"); a partir de 24 h sai em dias, com as horas que sobram (ex.: "1 dia", "2 dias", "3 dias e 23 h")

### CA-06: Falha ao carregar

- **Dado** `/disponiveis` ou `/orcamentos` respondendo com erro
- **Quando** o hub abre
- **Então** aparece "Erro ao carregar dados. Tente novamente." com o botão "Tentar novamente"

## 2. O que fazer nesta tarefa

### Fica fora

- O envio do orçamento (task (c) da demo) e a tela `gerar-orcamento`.
- Criar pedido direto no front (estacionamento: perfil do prestador).
- Home da cliente (task própria da demo, depois da (c)).
- Mostrar a categoria da solicitação nos cards.
- Mudar a API (contrato, rotas, Swagger).

### Decisões

- Duas seções, separando `/disponiveis` pelo `idPrestadorDireto`; diretas vazias mostram aviso — descartadas: lista única com etiqueta e tirar as diretas da tela — rodada de 2026-12-01 (Q1 B, com o aviso pedido pelo Juno).
- Solicitação já orçada mostra "Orçamento enviado" com o botão desabilitado, cruzando com a resposta de `GET /orcamentos` que o hub já busca — descartadas: esconder (some sem explicação) e deixar como está (envio duplicado) — Q2 A.
- Coluna "Serviço" mostra a descrição, com `GET /solicitacoes/:id` por orçamento — descartadas: tirar a coluna (linha sem contexto) e mostrar o código "#…" (id na tela) — Q3 A.
- Prazo legível em dias e horas, por uma função de exibição que a task (c) reaproveita; a API continua em horas — descartada: "N h" sempre ("95 h" obriga a fazer conta) — Q4 A seguida de Q4 B na rodada de 2026-12-01.
- Rótulos Pendente / Aceito / Não escolhido / Cancelado e coluna "Enviado em" (`dataCriacao`) — descartada: manter "Recusado" (ninguém recusa: `encerrado` vem do aceite de outro orçamento ou do cancelamento) — Q5 A.
- Estado em signals, porque o app é zoneless — rodada da demo (5A).

### Em aberto

nada

### Passos

1. `prazo-horas.pipe.ts` (pipe puro `prazoHoras`) com o seu teste.
2. `orcamento.model.ts` no formato da API (`OrcamentoResposta` do Swagger), com os 4 status.
3. Componente: signals no lugar dos campos; `forkJoin` de `/disponiveis` e `/orcamentos`; gerais e diretas por `idPrestadorDireto`; conjunto de `idSolicitacao` orçadas; descrições por `GET /solicitacoes/:id`; rótulos; tira os exemplos e a chamada `?tipo=direto`.
4. Template: seções com as listas reais, aviso de diretas vazias, "Orçamento enviado", tabela com os campos novos.
5. `hub-prestador.component.spec.ts` com a API simulada (`HttpTestingController`), sem `detectChanges()` manual.
6. Checagem manual no navegador com o prestador do `seed:demo`.

### Ler antes de começar

- `web/src/app/features/prestador/hub/hub-prestador.component.ts`
- `web/src/app/features/prestador/hub/hub-prestador.component.html`
- `web/src/app/core/models/orcamento.model.ts`
- `web/src/app/core/models/solicitacao.model.ts`
- `api/src/http/docs/swagger.config.ts`
- `api/src/domain/use-cases/solicitacao/buscar-solicitacoes-disponiveis-prestador/buscar-solicitacoes-disponiveis-prestador.use-case.ts`

### Arquivos previstos

- criados: `web/src/app/shared/pipes/prazo-horas.pipe.ts`, `web/src/app/shared/pipes/prazo-horas.pipe.spec.ts`, `web/src/app/features/prestador/hub/hub-prestador.component.spec.ts`
- alterados: `hub-prestador.component.ts`, `hub-prestador.component.html` (e `.scss` só para o aviso de vazio e o estado "Orçamento enviado"), `web/src/app/core/models/orcamento.model.ts`

### Não deve mudar

- A API (rotas, DTOs, Swagger); `gerar-orcamento` e `orcamentos.service.ts` (task (c)); a home da cliente; a navegação para `/prestador/gerar-orcamento?idSolicitacao=<id>`.

Precisou alterar um arquivo fora dos previstos, uma dependência, um schema ou um contrato da API?
Pare e avise antes: isso é mudança de escopo e precisa ser aprovada (e registrada nesta task).

### Impacto

- **Contrato da API:** não
- **Banco:** não
- **Front:** sim — hub do prestador com dados reais, marcação de já orçada, tabela de orçamentos com os campos da API e prazo legível
- **Permissões e segurança:** não
- **Testes existentes que mudam de propósito:** não (procurei `hub-prestador` e `orcamento.model` nos `.spec.ts`: só o `solicitar-orcamento`, que não usa esses arquivos)
- **Documentação:** não

Teste que quebrar e não estiver no eixo de testes é regressão até prova em contrário.

## 3. Como validar o que foi feito

**Antes de começar:** rode as suítes que a task afeta (lista abaixo) e anote o resultado no
Andamento. Assim, o que já estava quebrado não se confunde com o que a task quebrou.

| Critério | Teste que prova |
|---|---|
| CA-01 | `hub-prestador.component.spec.ts` — "deve mostrar as gerais e as diretas vindas de /disponiveis (CA-01)" |
| CA-02 | `hub-prestador.component.spec.ts` — "deve avisar quando não há solicitação direta (CA-02)" |
| CA-03 | `hub-prestador.component.spec.ts` — "deve marcar a solicitação já orçada e manter o link das outras (CA-03)" |
| CA-04 | `hub-prestador.component.spec.ts` — "deve listar os orçamentos com os campos da API (CA-04)" |
| CA-05 | `prazo-horas.pipe.spec.ts` — "deve mostrar o prazo em horas ou em dias e horas (CA-05)" |
| CA-06 | `hub-prestador.component.spec.ts` — "deve avisar quando os dados não carregam (CA-06)" |

Comandos (em `web/`, Docker `node:22`):

- `rtk npx ng test --watch=false`
- `rtk npx ng build`
- **Mutação manual:** listas em campo comum (sem signal); diretas sem filtrar por `idPrestadorDireto`; não cruzar com os orçamentos; `encerrado` como "Recusado"; prazo sempre em horas; dias sem as horas que sobram.
- **Checagem manual:** no navegador, com o prestador do `seed:demo`: a solicitação do seed com "Orçamento enviado", a tabela com o orçamento pendente (descrição, R$ 1.800,00, "1 dia") e, depois de a cliente criar uma solicitação em Pedreiro, o card dela com "Gerar orçamento".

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
