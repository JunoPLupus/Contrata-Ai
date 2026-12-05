# Task: Aceite com aviso de pagamento

- **Status:** `aberta`
- **Criado em:** 2026-12-05
- **Atualizado em:** 2026-12-05 — criação
- **Tipo:** `feat`
- **Alcance:** `só front`
- **Modo:** `agente implementa, Juno revisa`
- **Spec:** [spec.md](../spec.md) · [design.md](../design.md)
- **Bloqueada por:** 11-tela-do-pedido.md
- **Branch:** `feat/juno/fluxo-principal-da-demo-12`

## 1. Contexto e critérios

### Problema

A tela do pedido (11) mostra os orçamentos recebidos, mas a cliente não tem como aceitar nenhum: o aceite
existe na API (`PATCH /orcamentos/{id}/aceitar`) e não aparece no front. Sem ele, o fluxo da demo para antes
do contrato, e o aviso de pagamento do RF13 não é mostrado em lugar nenhum.

### Objetivo

No pedido aberto, cada orçamento disponível ganha o botão "Aceitar orçamento", no card e na janela de
detalhes, e a lista ganha, acima dela, a faixa "Apenas um orçamento pode ser aceito por pedido. Ao aceitar
um, os demais orçamentos disponíveis são encerrados automaticamente.". O botão abre o aviso de pagamento numa
janela, e o aceite só pode ser confirmado com a ciência marcada (CA-05). Com o aceite feito, a janela fecha e a
tela recarrega: o pedido vira "Orçamento aceito", o aceito sobe com destaque e os outros ficam encerrados.
Com o aceite recusado pela API, a janela fecha, a mensagem da API aparece acima da lista e a tela recarrega
(CA-07).

### Referências

- Spec: escopo da tela do pedido ("aceite com o aviso de pagamento e confirmação de ciência, só no pedido
  aberto; depois do aceite, a cliente vai direto ao contrato"); CA-05 e CA-07.
- Design: nota da 12 na lista de tasks (botão no card disponível e na janela, faixa informativa, aviso numa
  janela); "Códigos HTTP dos critérios" (CA-07 → 422, mensagem mostrada como veio); mutação manual "bloqueio
  do aceite sem ciência".
- `docs/requisitos-e-casos-de-uso.md`: RF13, UC12 (aceitar orçamento) e UC13 (exibir aviso de pagamento).
- Desenho do Juno de 2026-12-05 (`.notes/desenhos/2026-12-05-tela-do-pedido-aberto.png` e `-janela.png`, fora
  do git): botão laranja com `faCheck` à direita do card e no pé da janela; faixa azul clara com ícone de
  informação acima da lista.
- `11-tela-do-pedido.md` (a tela, a janela e o card que esta task muda) e `13-detalhe-contrato.md` (troca o
  que acontece depois do aceite).
- `api/src/http/routes/orcamento/orcamento.routes.ts` (Swagger do `PATCH /orcamentos/{id}/aceitar`: 200 com
  `OrcamentoResposta`; 422 com `{ message }`).

### Critérios de aceite

CA-05 e CA-07. O "aceite leva ao contrato" é da `13-detalhe-contrato.md`: aqui, o aceite feito recarrega a
tela do pedido (Decisões).

## 2. O que fazer nesta tarefa

### Fica fora

- Ir ao contrato depois do aceite e o "Ver contrato" no card do aceito: `13-detalhe-contrato.md` (CA-06 e
  CA-08).
- Mudar a API: o `PATCH /orcamentos/{id}/aceitar` de hoje já encerra os outros orçamentos, fecha o pedido e
  cria o contrato.
- Notificar os outros prestadores (RF14) e guardar a ciência no aceite (o contrato já nasce com
  `cienciaPagamento`).
- Aceite no pedido encerrado ou cancelado e nos orçamentos aceitos ou encerrados (continuam só leitura, CA-18).
- O "+" flutuante e a extração de `.loading-state`/`.error-state` (ficaram para depois na 11).

### Decisões

- **Aviso de pagamento numa janela própria**, o `<app-janela>` da 11, aberta pelo "Aceitar orçamento" do card
  ou da janela de detalhes; vindo da janela de detalhes, ela fecha e a do aviso abre no lugar (nunca duas
  janelas) — descartados: um segundo passo dentro da janela de detalhes (dois estados numa janela) e o aviso
  em linha abaixo do card (a lista muda de lugar) — rodada da abertura, Q1 A, 2026-12-05.
- **Depois do aceite feito, a janela fecha e a tela do pedido recarrega** (pedido "Orçamento aceito", aceito
  no topo com destaque, os outros encerrados, sem botões de aceite e sem a faixa). A `13-detalhe-contrato.md`
  troca isso pela ida ao detalhe do contrato (CA-06) — descartados: navegar já para a rota do contrato (não
  existe antes da 13; cairia na home) e esperar a 13 (ela depende da 12) — rodada da abertura, Q2 A,
  2026-12-05.
- **Aceite recusado pela API (CA-07):** a janela fecha, a mensagem que a API devolveu (`message`) aparece
  acima da lista com `role="alert"` e a tela recarrega, para o card mostrar o estado real; sem `message`
  (erro de rede ou 500), "Não foi possível aceitar o orçamento. Tente novamente." — descartado: a mensagem
  dentro da janela do aviso, aberta (a lista atrás seguiria mostrando "Disponível") — rodada da abertura,
  Q3 A, 2026-12-05; o texto sem `message` é proposta desta task.
- **Texto do aviso:** título "Antes de aceitar"; texto "O pagamento do serviço é combinado diretamente entre
  você e o prestador. O ContrataAí não intermedeia nem garante pagamentos."; caixa de ciência "Estou ciente de
  que o pagamento é combinado só entre mim e o prestador."; botões "Confirmar aceite" (desabilitado até a
  caixa ser marcada, e enquanto o aceite é enviado) e "Cancelar" (fecha sem aceitar). A caixa começa
  desmarcada a cada abertura — rodada da abertura, Q4 A, 2026-12-05; a caixa desmarcada a cada abertura é
  proposta desta task.
- **Faixa informativa** só no pedido aberto com pelo menos um orçamento disponível, com o texto do desenho e
  `faCircleInfo` — descartado: sempre no pedido aberto, junto do estado vazio — rodada da abertura, Q5 A,
  2026-12-05. A faixa entra na base como `.aviso .aviso--info` (`_avisos.scss`, importado no `styles.scss`),
  documentada no guia, porque o aviso de pagamento também é um aviso — proposta desta task.
- **"Aceitar orçamento" só nos orçamentos `pendente` do pedido `aberta`**, no card (à direita do valor, como
  no desenho; no celular, embaixo, com a largura toda) e no pé da janela de detalhes, com `faCheck` —
  design (nota da 12).
- **O card do orçamento deixa de ser um `<button>`:** um botão não pode ficar dentro de outro. O card vira um
  `<article>` com dois botões: o de abrir os detalhes cobre o card inteiro (o clique em qualquer lugar do card
  continua abrindo a janela) e o "Aceitar orçamento" fica por cima dele — descartados: o card inteiro como
  botão sem o aceite no card (o desenho tem o botão no card) e o aceite só na janela (idem) — proposta da
  abertura, 2026-12-05.
- **`OrcamentosService.aceitar(id)`** no padrão do `criar` (`PATCH /orcamentos/{id}/aceitar`) — padrão
  vigente.

### Em aberto

nada

### Passos

1. Rodar o `ng build` e o `ng test` e anotar no Andamento (base).
2. `aceitar(id)` no `OrcamentosService`.
3. Base: `.aviso` e `.aviso--info` em `_avisos.scss` (importado no `styles.scss`), na vitrine e no guia.
4. Tela do pedido: card como `<article>` com o botão de abrir cobrindo o card; "Aceitar orçamento" no card e
   na janela de detalhes (só pendente de pedido aberto); faixa informativa; janela do aviso com a caixa de
   ciência; aceite com sucesso (recarrega) e com erro (mensagem acima da lista e recarrega).
5. `pedido.component.spec.ts`: seletores do card ajustados e os testes da seção 3.
6. Build, testes, busca da seção 4 do guia, mutação e navegador.

### Ler antes de começar

- `web/src/app/features/cliente/pedido/pedido.component.ts` (e `.html`, `.scss`, `.spec.ts`)
- `web/src/app/shared/components/janela/janela.component.ts` e `janela.testing.ts`
- `web/src/app/core/services/orcamentos.service.ts`
- `web/src/app/features/prestador/gerar-orcamento/gerar-orcamento.component.ts` (erro da API mostrado com
  `e.error?.message`)
- `web/src/styles/_cards.scss`, `web/src/styles/_botoes.scss`, `web/src/styles/_formularios.scss`,
  `web/src/styles.scss` e `.agents/docs/guides/front.md`
- `web/src/app/features/vitrine/vitrine.component.html`
- `api/src/http/routes/orcamento/orcamento.routes.ts` (Swagger do aceite)

### Arquivos previstos

- Criados: `web/src/styles/_avisos.scss`.
- Alterados: `web/src/app/features/cliente/pedido/pedido.component.ts`, `.html`, `.scss` e `.spec.ts`;
  `web/src/app/core/services/orcamentos.service.ts`; `web/src/styles.scss`;
  `web/src/app/features/vitrine/vitrine.component.html`; `.agents/docs/guides/front.md` (o `.aviso` e o card
  com uma ação dentro); esta task.

### Não deve mudar

- A API e o contrato do `PATCH /orcamentos/{id}/aceitar`.
- O pedido encerrado e o cancelado na tela (continuam só leitura, sem faixa e sem aceite: CA-18).
- O visual dos cards da 11 (estado, destaque, esmaecido, inicial, prazo e valor) e o que abre a janela de
  detalhes (clique em qualquer lugar do card).
- O componente `janela`, "Meus pedidos" e as outras telas.

Precisou alterar um arquivo fora dos previstos, uma dependência, um schema ou um contrato da API?
Pare e avise antes: isso é mudança de escopo e precisa ser aprovada (e registrada nesta task).

### Impacto

- **Contrato da API:** não — usa o `PATCH /orcamentos/{id}/aceitar` de hoje.
- **Banco:** não
- **Front:** sim — aceite na tela do pedido (botões, faixa, janela do aviso); o card do orçamento passa de
  `<button>` a `<article>` com dois botões; `.aviso` na base.
- **Permissões e segurança:** não — a API continua conferindo a dona do pedido (403) e os status (422).
- **Testes existentes que mudam de propósito:** sim — em `pedido.component.spec.ts`, os seletores e o clique
  do card (`button.orcamento` passa a ser o botão de abrir dentro do `article`) e o teste "usa as classes
  globais de página, card e etiqueta (CA-03)" (as classes `card` ficam no `article`); o que cada teste prova
  não muda. "não deve oferecer aceite em nenhum orçamento do pedido encerrado (CA-18)" continua igual e passa a
  provar algo de verdade, porque o botão existe no pedido aberto. Procurado por "button.orcamento",
  "Aceitar", "card--interativo" e "OrcamentosService" nos `.spec.ts`.
- **Documentação:** sim — `.agents/docs/guides/front.md` (o `.aviso` e o card clicável com uma ação dentro).

Teste que quebrar e não estiver no eixo de testes é regressão até prova em contrário.

## 3. Como validar o que foi feito

**Antes de começar:** rode as suítes abaixo e anote o resultado no Andamento (o `app.spec.ts` já falha,
"should render title").

| Critério | Teste que prova |
|---|---|
| CA-05 | `pedido.component.spec.ts` — "deve mostrar o aviso de pagamento ao aceitar e só confirmar com a ciência marcada (CA-05)" |
| CA-05 | `pedido.component.spec.ts` — "deve abrir o aviso de pagamento pelo aceite da janela de detalhes, fechando a de detalhes (CA-05)" |
| CA-05 | `pedido.component.spec.ts` — "deve aceitar o orçamento com a ciência marcada e recarregar o pedido (CA-05)" |
| CA-07 | `pedido.component.spec.ts` — "deve mostrar a mensagem da API quando o aceite é recusado e recarregar o pedido (CA-07)" |

Também na suíte, sem critério próprio: o aceite só nos pendentes do pedido aberto; a faixa só com orçamento
disponível; "Cancelar" fecha sem chamar a API; a caixa desmarcada ao reabrir; a mensagem padrão do erro sem
`message`; o clique no card continua abrindo a janela de detalhes; e o CA-18 da 11 continuando verde.
Valores esperados escritos à mão (ex.: "Só é possível aceitar um orçamento com status 'pendente'.").

Comandos (Docker `node:22`, da raiz do projeto):

- `rtk docker run --rm -v "$PWD/web":/app -w /app node:22 npx ng build` (depois, apagar `web/dist` pelo
  Docker, porque ele é criado como root)
- `rtk docker run --rm -v "$PWD/web":/app -w /app node:22 npx ng test --watch=false`
- Busca de valores escritos à mão (seção 4 do guia de front) em `web/src/app/features/cliente/pedido` e em
  `web/src/styles/_avisos.scss`, que deve sair vazia.
- **Mutação manual:** confirmar sem a ciência (o botão sempre habilitado); a caixa não desmarcando ao
  reabrir; o aceite em todo orçamento (também no aceito e no encerrado); a faixa sempre visível; o erro sem a
  mensagem da API; o sucesso sem recarregar; a janela de detalhes sem fechar ao ir para o aviso (7 mutantes;
  todos devem ser detectados).
- **Checagem manual:** no navegador (desktop e celular), com a conta de demo da cliente, comparado com o
  desenho: aceitar o orçamento do pedido aberto do seed pelo card e por dentro da janela (cancelar uma vez,
  confirmar na outra) e ver o pedido virar "Orçamento aceito"; para o CA-07, abrir o pedido em duas abas,
  aceitar numa e confirmar na outra. Sem as contas de demo para o agente, fica para a revisão do Juno; no fim,
  rodar o seed de novo (`docker exec -e DEMO_SENHA=… contrataai-api-dev npm run seed:demo`).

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
