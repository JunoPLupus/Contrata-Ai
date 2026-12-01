# Task: Hub do prestador com dados reais

- **Status:** `concluída`
- **Criado em:** 2026-12-01
- **Atualizado em:** 2026-12-01 — concluída (aprovada pelo Juno)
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

O hub ("Pedidos") mostra os pedidos gerais e os diretos para ele vindos de `GET /solicitacoes/disponiveis` e marca os que ele já orçou; a tabela de orçamentos enviados sai da tela (vai para a spec do redesenho). O pipe `prazoHoras` fica pronto para a task (c).

### Referências

Achados do front para a demo de 2026-12-02 (item 2); rodada de 2026-12-01 (preparar a demo: 5A e 6A; desta task: Q1 a Q5 e, na revisão, Q1 e Q2 e os textos Q1 e Q2); task `2026-12-01-cascata-categorias-solicitacao.md` (mesmo padrão de signals e de teste).

### CA-01: Gerais e diretas vindas de /disponiveis

- **Dado** `GET /solicitacoes/disponiveis` devolvendo uma solicitação geral (sem `idPrestadorDireto`) e uma direta para ele
- **Quando** o hub abre
- **Então** a geral aparece em "Pedidos gerais" e a direta em "Pedidos diretos", sem nenhum card "Exemplo"
- **E** o hub não chama `GET /solicitacoes?tipo=direto`

### CA-02: Seção de diretas vazia

- **Dado** `/disponiveis` sem nenhuma solicitação direta
- **Quando** o hub abre
- **Então** a seção "Pedidos diretos" mostra "Nenhuma solicitação direta para você."

### CA-03: Solicitação já orçada

- **Dado** uma solicitação disponível que tem um orçamento dele em `GET /orcamentos`
- **Quando** o hub abre
- **Então** o card dela mostra "Orçamento enviado" com o botão desabilitado, e as outras mostram "Fazer orçamento" levando a `/prestador/gerar-orcamento?idSolicitacao=<id>`

### CA-04: Tela "Pedidos", sem a tabela de orçamentos

- **Dado** o hub com pedidos e orçamentos carregados
- **Quando** a tela aparece
- **Então** o título é "Pedidos", com o subtítulo "Pedidos abertos nas categorias dos seus serviços.", sem "Central de Oportunidades" nem a tabela "Meus orçamentos enviados"
- **E** o hub não busca `GET /solicitacoes/:id`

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
- Tela de orçamentos enviados e de detalhes do orçamento, padrão de navegação (menu lateral ou superior) e reorganização do hub: spec do redesenho, depois da apresentação (revisão de 2026-12-01, Q2 A).
- Mudar a API (contrato, rotas, Swagger).

### Decisões

- Duas seções, separando `/disponiveis` pelo `idPrestadorDireto`; diretas vazias mostram aviso — descartadas: lista única com etiqueta e tirar as diretas da tela — rodada de 2026-12-01 (Q1 B, com o aviso pedido pelo Juno).
- Solicitação já orçada mostra "Orçamento enviado" com o botão desabilitado, cruzando com a resposta de `GET /orcamentos` que o hub já busca — descartadas: esconder (some sem explicação) e deixar como está (envio duplicado) — Q2 A.
- Prazo legível em dias e horas, por uma função de exibição que a task (c) reaproveita; a API continua em horas — descartada: "N h" sempre ("95 h" obriga a fazer conta) — Q4 A seguida de Q4 B na rodada de 2026-12-01.
- A tabela "Meus orçamentos enviados" sai do hub; `GET /orcamentos` fica só para marcar os já orçados — descartadas: tabela com descrição, valor, prazo e status (Q3 A e Q5 A da abertura; muita informação na tela e sem acesso a detalhes) e pausar a task até o redesenho (o hub voltaria aos exemplos) — revisão de 2026-12-01 (Q1 B).
- Textos: título "Pedidos" (igual ao menu) com subtítulo, seções "Pedidos gerais" e "Pedidos diretos", sem o breadcrumb; botão "Fazer orçamento" — descartados: "Pedidos disponíveis", "Enviar orçamento" (soa como envio imediato), "Orçar" e deixar para a spec — revisão de 2026-12-01 (textos Q1 A e Q2 A).
- Estado em signals, porque o app é zoneless — rodada da demo (5A).

### Em aberto

nada

### Passos

1. `prazo-horas.pipe.ts` (pipe puro `prazoHoras`) com o seu teste.
2. `orcamento.model.ts` no formato da API (`OrcamentoResposta` do Swagger), com os 4 status (o hub lê `idSolicitacao`).
3. Componente: signals no lugar dos campos; `forkJoin` de `/disponiveis` e `/orcamentos`; gerais e diretas por `idPrestadorDireto`; conjunto de `idSolicitacao` orçadas; tira os exemplos, a chamada `?tipo=direto` e a tabela de orçamentos.
4. Template: título "Pedidos", seções "Pedidos gerais" e "Pedidos diretos" com as listas reais, aviso de vazio, "Fazer orçamento" e "Orçamento enviado"; sem breadcrumb nem tabela.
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
- alterados: `hub-prestador.component.ts`, `hub-prestador.component.html` e `.scss` (aviso de vazio, estado "Orçamento enviado" e estilos da tabela que saiu), `web/src/app/core/models/orcamento.model.ts`

### Não deve mudar

- A API (rotas, DTOs, Swagger); `gerar-orcamento` e `orcamentos.service.ts` (task (c)); a home da cliente; a navegação para `/prestador/gerar-orcamento?idSolicitacao=<id>`.

Precisou alterar um arquivo fora dos previstos, uma dependência, um schema ou um contrato da API?
Pare e avise antes: isso é mudança de escopo e precisa ser aprovada (e registrada nesta task).

### Impacto

- **Contrato da API:** não
- **Banco:** não
- **Front:** sim — hub do prestador ("Pedidos") com dados reais e marcação de já orçado, sem a tabela de orçamentos; pipe de prazo legível para a (c)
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
| CA-04 | `hub-prestador.component.spec.ts` — "deve mostrar a tela Pedidos sem a tabela de orçamentos (CA-04)" |
| CA-05 | `prazo-horas.pipe.spec.ts` — "deve mostrar o prazo em horas ou em dias e horas (CA-05)" |
| CA-06 | `hub-prestador.component.spec.ts` — "deve avisar quando os dados não carregam (CA-06)" |

Comandos (em `web/`, Docker `node:22`):

- `rtk npx ng test --watch=false`
- `rtk npx ng build`
- **Mutação manual:** listas em campo comum (sem signal); diretas sem filtrar por `idPrestadorDireto`; não cruzar com os orçamentos; título antigo de volta; prazo sempre em horas; dias sem as horas que sobram.
- **Checagem manual:** no navegador, com o prestador do `seed:demo`: título "Pedidos", a solicitação do seed com "Orçamento enviado", a criada pela cliente com "Fazer orçamento" e nenhuma tabela de orçamentos.

A task só está concluída com todos os comandos passando e a evidência registrada no fechamento.
"Terminei" sem evidência não conta: se uma checagem não pôde ser feita, diga qual e por quê.

## 4. Andamento

- 2026-12-01 — iniciar: aprovada pelo Juno; branch `fix/juno/hub-prestador-dados-reais` criada a partir da `main` no commit de base `9e306c67`.
- 2026-12-01 — base de achados da governança (1):

```text
.agents/skills/spec/SKILL.md [AVISO] governanca.skill-pendente pendência: skill 'adr' citada, ainda não existe
```

- 2026-12-01 — antes de começar: `ng test` com 1 falha que já existia (`app.spec.ts` › "should render title") e 1 passando. A branch partiu da `main` sem a task (a) (PR ainda não aberto); as duas não mexem nos mesmos arquivos.

- 2026-12-01 — revisão do Juno: a tabela de orçamentos sai do hub (Q1 B; pouco útil e sem acesso a detalhes), o redesenho (navegação, hub, tela de orçamentos) vira spec depois da apresentação (Q2 A) e os textos mudam para "Pedidos" e "Fazer orçamento" (textos Q1 A e Q2 A). CA-04, Objetivo, Fica fora, Decisões, Passos e validação atualizados.
- 2026-12-01 — encerrada: aprovada pelo Juno; governança sem erro novo (1 antigos).

## 5. Fechamento

- **O que foi feito:** o hub ("Pedidos") guarda pedidos e orçamentos em signals; gerais e diretos saem de `GET /solicitacoes/disponiveis`, separados pelo `idPrestadorDireto`, com aviso quando uma seção está vazia; o pedido que ele já orçou mostra "Orçamento enviado" com o botão desabilitado, e os outros "Fazer orçamento". Título "Pedidos" com subtítulo, seções "Pedidos gerais" e "Pedidos diretos". Saíram os 6 cards "Exemplo", a chamada `?tipo=direto`, o código "#…" dos cards, o breadcrumb "Central de Oportunidades" e a tabela "Meus orçamentos enviados" (com os estilos dela). Novo pipe `prazoHoras`, para a (c).
- **Arquivos alterados:** os previstos: `prazo-horas.pipe.ts` e `.spec.ts` (novos), `hub-prestador.component.spec.ts` (novo), `hub-prestador.component.ts`, `.html`, `.scss` e `orcamento.model.ts`.
- **Decisões tomadas no caminho:** seção de gerais vazia também mostra aviso ("Nenhuma solicitação disponível nas suas categorias."), pelo mesmo motivo do CA-02. `orcamento.model.ts` segue o `OrcamentoResposta` do Swagger (ninguém o usava no formato antigo; o hub lê só o `idSolicitacao`). Na revisão, a tabela saiu (Q1 B) e os textos mudaram (textos Q1 A e Q2 A); a primeira versão, com a tabela (descrição por `GET /solicitacoes/:id`, valor com `Intl`, rótulos Não escolhido/Cancelado), foi desfeita e não entra no commit. O pipe ficou, porque a (c) vai usá-lo (Q4 B).
- **Testes antes de começar:** `ng test`: 1 arquivo falhando (`app.spec.ts` › "should render title", que já falhava) e 1 teste passando.
- **Testes no fim:** `ng test`: 9 testes, 8 passando e a mesma falha antiga do `app.spec.ts`; `hub-prestador.component.spec.ts` 5/5 e `prazo-horas.pipe.spec.ts` 2/2. Os 5 do hub falham no código antigo (o pipe não existia). `ng build` ok. Mutação: 6 mutantes, 5 mortos — diretas sem filtrar (CA-01, CA-02), não cruzar com os orçamentos (CA-03), título antigo de volta (CA-04), prazo sempre em horas (CA-05), dias sem as horas que sobram (CA-05); 1 equivalente: lista de pedidos em campo comum, porque as seções só aparecem depois que o signal `loading` muda no mesmo callback, e o `computed` é lido só então (na primeira versão, com a tabela, esse mutante morria).
- **Evidência por critério:** CA-01 → teste "deve mostrar as gerais e as diretas vindas de /disponiveis (CA-01)" passando; CA-02 → teste "deve avisar quando não há solicitação direta (CA-02)" passando; CA-03 → teste "deve marcar a solicitação já orçada e manter o link das outras (CA-03)" passando; CA-04 → teste "deve mostrar a tela Pedidos sem a tabela de orçamentos (CA-04)" passando; CA-05 → teste "deve mostrar o prazo em horas ou em dias e horas (CA-05)" passando; CA-06 → teste "deve avisar quando os dados não carregam (CA-06)" passando. Checagem manual no `ng serve` com o prestador do `seed:demo` (token de teste assinado com o `JWT_SECRET` de dev): título "Pedidos", seções "Pedidos gerais" e "Pedidos diretos", o muro do seed com "Orçamento enviado", o pedido criado pela cliente com "Fazer orçamento", "Nenhuma solicitação direta para você." e nenhuma tabela.
- **Checagens não feitas:** nenhuma (conferência da tela pelo DOM; o Juno viu a primeira versão no navegador).
- **Ficou para depois:** spec do redesenho, depois da apresentação: padrão de navegação (menu lateral ou superior, "Mudar perfil" e "Sair"), organização do hub, tela de orçamentos enviados e de detalhes do orçamento; categoria nos cards; `app.spec.ts` que já falhava.
- **Commits entregues:**

```text
fix(prestador): Mostra os dados reais no hub do prestador

- guarda solicitações e orçamentos em signals, porque o app é
  zoneless e o hub só mostrava os cards de exemplo;
- separa gerais e diretas de /solicitacoes/disponiveis e avisa
  quando não há diretas;
- marca o pedido já orçado, para não gerar orçamento duplicado;
- troca "Central de Oportunidades" por "Pedidos", como no menu, e o
  botão por "Fazer orçamento";
- tira a tabela de orçamentos enviados, que vai para uma tela própria;
- adiciona o pipe prazoHoras, que mostra dias e horas.

Task: 2026-12-01-hub-prestador-dados-reais.md
```

Arquivos:
- `web/src/app/shared/pipes/prazo-horas.pipe.ts`
- `web/src/app/shared/pipes/prazo-horas.pipe.spec.ts`
- `web/src/app/features/prestador/hub/hub-prestador.component.ts`
- `web/src/app/features/prestador/hub/hub-prestador.component.html`
- `web/src/app/features/prestador/hub/hub-prestador.component.scss`
- `web/src/app/features/prestador/hub/hub-prestador.component.spec.ts`
- `web/src/app/core/models/orcamento.model.ts`

```text
docs(prestador): Fecha a task do hub do prestador

- registra o fechamento com a evidência por critério.

Task: 2026-12-01-hub-prestador-dados-reais.md
```

Arquivos:
- `.agents/docs/tasks/done/2026-12-01-hub-prestador-dados-reais.md`
