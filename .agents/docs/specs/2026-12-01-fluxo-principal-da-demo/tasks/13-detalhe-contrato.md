# Task: Detalhe do contrato

- **Status:** `aberta`
- **Criado em:** 2026-12-05
- **Atualizado em:** 2026-12-05 — criação
- **Tipo:** `feat`
- **Alcance:** `só front`
- **Modo:** `agente implementa, Juno revisa`
- **Spec:** [spec.md](../spec.md) · [design.md](../design.md)
- **Bloqueada por:** 08-resumo-contratos.md, 23-whatsapp-obrigatorio-api.md
- **Branch:** `feat/juno/fluxo-principal-da-demo-13`

## 1. Contexto e critérios

### Problema

Não existe tela de contrato no front. Depois do aceite, a cliente não tem onde ver o WhatsApp do prestador, e
o prestador não tem onde ver o contrato que ganhou. A API já entrega tudo: `GET /contratos/:id` devolve o
contrato com o resumo (`descricaoSolicitacao`, `valorEstimado`, `nomeCliente`, `nomePrestador`, da task 08) e
o `whatsappPrestador` quando liberado. O `contrato.model.ts` do front está desatualizado (campos em snake_case,
como `id_solicitacao` e `whatsapp_liberado`, que a API não devolve) e nenhum arquivo o usa.

### Objetivo

As rotas `/cliente/contratos/:id` e `/prestador/contratos/:id` abrem a mesma tela, pelos desenhos do Juno:

- **Topo:** "Voltar", o rótulo "MEU CONTRATO", o título "Detalhes do contrato" e a etiqueta do status.
- **Card do resumo:** avatar com a inicial e o nome da outra parte (a cliente vê o prestador; o prestador vê a
  cliente), a descrição completa do pedido e, abaixo de uma linha, "VALOR ESTIMADO", "DATA DO ACEITE" (com
  ícone de calendário) e "PRAZO ESTIMADO" (com ícone de relógio).
- **Cliente:** card "WHATSAPP DO PRESTADOR", com o número e o botão "Conversar no WhatsApp", que abre
  `https://wa.me/55<dígitos>?text=<mensagem padrão>` numa aba nova, em todo status.
- **Prestador:** aviso "A cliente vai entrar em contato pelo WhatsApp para combinar os detalhes do serviço.",
  só nos contratos que não estão encerrados (concluído ou cancelado).

Testada abrindo a URL do contrato direto; os caminhos até ela (depois do aceite, "Ver contrato" e "Meus
contratos") são das tasks 22 e 14.

### Referências

- Spec: CA-09; CA-06 (o link do WhatsApp com a mensagem padrão, que a 22 prova no aceite); decisão "O WhatsApp
  do prestador aparece como link que abre a conversa, com mensagem padrão curta e direta"; decisão "Com o
  WhatsApp sempre presente, o detalhe do contrato não tem o caso 'prestador sem WhatsApp'".
- Design: nota **13** em "Notas da lista"; decisões "Perfil ativo = área da rota" e o link
  `https://wa.me/<número>?text=<mensagem>` nas referências técnicas.
- Desenhos do Juno (2026-12-05): `.notes/desenhos/2026-12-05-tela-detalhes-contrato-visao-cliente.png.png` e
  `.notes/desenhos/2026-12-05-tela-detalhes-contrato-visao-prestador.png`.
- `11-tela-do-pedido.md` e `12-aceite.md`: tela do pedido, modelo de layout, testes e checagem manual.
- `08-resumo-contratos.md` (campos do resumo) e `23-whatsapp-obrigatorio-api.md` (o prestador sempre tem número
  num contrato novo).

### Critérios de aceite

CA-09. (O link do WhatsApp que a cliente vê nasce aqui, mas o critério de chegar ao contrato depois do aceite
é provado na `22-pedido-leva-ao-contrato.md`; ver Referências.)

## 2. O que fazer nesta tarefa

### Fica fora

- Chegar ao contrato pela tela do pedido (depois do aceite e pelo "Ver contrato"): `22-pedido-leva-ao-contrato.md`.
- A lista "Meus contratos" (rota `contratos`, que o item do menu já aponta e hoje cai na home): `14-meus-contratos.md`.
- Ações sobre o contrato (concluir, cancelar, atualizar status, extensão de prazo) e o motivo do cancelamento
  (spec, "Fica fora").
- Liberar o WhatsApp da cliente para o prestador (spec, "Fica fora").
- Qualquer mudança na API.
- O título/resumo do pedido na mensagem do WhatsApp: estacionamento do Juno (a mensagem usa o começo da
  descrição até o título existir).

### Decisões

- **Mensagem padrão do WhatsApp:** "Olá, {nome do prestador}! Aceitei o seu orçamento no ContrataAí para:
  {descrição do pedido}", com a descrição cortada nos primeiros 80 caracteres (com "…" quando cortada) —
  descartados: só "Aceitei o seu orçamento no ContrataAí." (não diz qual pedido); texto livre do Juno — rodada
  de abertura, Q2, 2026-12-05. Quando existir o título do pedido, ele substitui a descrição (estacionamento).
- **"Voltar":** a cliente volta ao pedido de origem (`/cliente/pedidos/:idSolicitacao`); o prestador volta ao
  hub (`/prestador/hub`). Quando a 14 chegar, os dois passam a voltar para "Meus contratos" — descartados: os
  dois para o início da área (perde o pedido de onde a cliente veio); a página anterior do navegador (quem abre
  a URL direto sai do app) — rodada de abertura, Q3, 2026-12-05.
- **Contrato encerrado (concluído ou cancelado):** a cliente continua vendo o card do WhatsApp; o aviso do
  prestador some — descartados: a tela igual em todo status (o aviso "vai entrar em contato" não faz sentido
  depois do serviço); esconder os dois (a cliente pode precisar falar com o prestador depois) — segunda rodada,
  Q1, 2026-12-05.
- **Etiqueta do status:** "Aguardando início", "Em andamento" e "Aguardando confirmação" em `info`; "Concluído"
  em `sucesso`; "Cancelado" em `erro`. Mapa `STATUS_CONTRATO` no `contrato.model.ts`, no padrão do
  `STATUS_SOLICITACAO` — descartado: "Aguardando início" em `neutra` (reservada para o que não é status) —
  segunda rodada, Q2, 2026-12-05.
- **Ícone do WhatsApp:** entra a dependência `@fortawesome/free-brands-svg-icons`, na mesma versão das outras do
  Font Awesome (^7.3.1), para o `faWhatsapp` do botão — descartado: ícone sólido genérico (`faComment`), que
  destoa do desenho — segunda rodada, Q3, 2026-12-05.
- **Uma tela para as duas áreas**, com o perfil lido do `data.perfil` da rota da área, como no
  `LogadoLayoutComponent`; o componente mora em `web/src/app/features/contrato/` por não ser de uma área só —
  design ("Perfil ativo = área da rota").
- **`contrato.model.ts` reescrito pela resposta da API** (`ContratoRespostaDTO`: `id`, `idSolicitacao`,
  `idOrcamento`, `status`, `dataAceite`, `prazoEstimado`, `nomeCliente?`, `nomePrestador?`,
  `descricaoSolicitacao?`, `valorEstimado?`, `whatsappPrestador?` e os outros campos da resposta) — leitura do
  código: o model de hoje está em snake_case e nenhum arquivo o usa.
- **`ContratosService` novo** (`core/services/contratos.service.ts`) com `buscarPorId(id)` em
  `GET /contratos/:id`, no padrão do `OrcamentosService` (token do `localStorage` no cabeçalho). A busca em
  `GET /contratos` fica para a 22 e a 14, quando alguém usar.
- **Link do WhatsApp:** o número é guardado formatado (ex.: `(63) 99999-0002`); o link usa só os dígitos com
  o 55 na frente, e a mensagem vai com `encodeURIComponent`. O número aparece no card como veio da API —
  leitura do código (VO de telefone guarda o valor como recebido).
- **Sem `whatsappPrestador`** (contrato antigo, de antes da 23): o card do WhatsApp não aparece, sem aviso — a
  spec tirou o caso "prestador sem WhatsApp" (CA-10); esconder só evita um botão quebrado.
- **Nome ausente** (prestador ou usuário apagado): "Prestador" ou "Cliente" no lugar, como o
  `NOME_SEM_PRESTADOR` da tela do pedido. **Erro ao carregar** (404, ou 403 de contrato de outra pessoa): a
  mensagem "Não foi possível carregar o contrato." com "Tentar novamente", como a tela do pedido.

### Em aberto

nada

### Passos

1. Rodar o build e os testes do front e anotar no Andamento (base).
2. Dependência `@fortawesome/free-brands-svg-icons` (`npm install` pelo Docker, atualizando `package.json` e
   `package-lock.json`).
3. `contrato.model.ts` reescrito, com o `STATUS_CONTRATO`; `ContratosService.buscarPorId`.
4. Componente do detalhe (`ts`, `html`, `scss`) pelos desenhos, reaproveitando as classes da base
   (`.btn--voltar`, `.etiqueta`, `.aviso--info`, `.card`) e só o SCSS próprio do layout.
5. Rotas `contratos/:id` nas áreas `cliente` e `prestador` (`app.routes.ts`) e os testes de rota.
6. Testes do componente (seção 3), build, testes, busca de valores escritos à mão e mutação manual.
7. Deixar a checagem manual pronta para o Juno (seção 3).

### Ler antes de começar

- Desenhos: `.notes/desenhos/2026-12-05-tela-detalhes-contrato-visao-cliente.png.png` e
  `.notes/desenhos/2026-12-05-tela-detalhes-contrato-visao-prestador.png`
- `.agents/docs/guides/front.md`
- `web/src/app/features/cliente/pedido/pedido.component.ts`, `.html`, `.scss` e `.spec.ts` (modelo de tela,
  carregamento, erro, "Voltar" e testes com `HttpTestingController`)
- `web/src/app/core/models/contrato.model.ts` e `web/src/app/core/models/solicitacao.model.ts`
  (`STATUS_SOLICITACAO`, `TomEtiqueta`)
- `web/src/app/core/services/orcamentos.service.ts` (padrão do service)
- `web/src/app/shared/layouts/logado/logado-layout.component.ts` (perfil pela rota)
- `web/src/app/app.routes.ts` e `web/src/app/app.routes.spec.ts`
- `web/src/styles/_etiquetas.scss`, `web/src/styles/_avisos.scss` e `web/src/styles/_cards.scss`
- `api/src/http/dto/contrato/contrato-resposta.dto.ts` (campos da resposta)
- `api/src/infra/seed/demo.seed.ts` (contratos da demo para a checagem manual)

### Arquivos previstos

- Criados:
  - `web/src/app/features/contrato/detalhe/detalhe-contrato.component.ts`, `.html`, `.scss` e `.spec.ts`
  - `web/src/app/core/services/contratos.service.ts`
- Alterados:
  - `web/src/app/core/models/contrato.model.ts`
  - `web/src/app/app.routes.ts` e `web/src/app/app.routes.spec.ts`
  - `web/package.json` e `web/package-lock.json`
  - esta task

### Não deve mudar

- A API (rotas, respostas, Swagger).
- A tela do pedido (`features/cliente/pedido/`): o "Ver contrato" e a ida ao contrato depois do aceite são da 22.
- O menu e o `LogadoLayoutComponent` (o item "Meus Contratos" já existe e aponta para a lista da 14).
- As classes da base em `web/src/styles/` (a tela usa as que existem; classe nova na base é mudança de escopo).
- As outras dependências do `package.json`.

Precisou alterar um arquivo fora dos previstos, uma dependência, um schema ou um contrato da API?
Pare e avise antes: isso é mudança de escopo e precisa ser aprovada (e registrada nesta task).

### Impacto

- **Contrato da API:** não — a tela usa o `GET /contratos/:id` como está.
- **Banco:** não.
- **Front:** sim — duas rotas novas, a tela do detalhe, o `ContratosService`, o model de contrato reescrito e a
  dependência `@fortawesome/free-brands-svg-icons`.
- **Permissões e segurança:** não — as rotas ficam dentro das áreas com `authGuard` (e `prestadorGuard` na do
  prestador); a API continua recusando contrato de quem não é parte (403).
- **Testes existentes que mudam de propósito:** não — procurado por "contrato" nos `.spec.ts` do front: só o
  `logado-layout.component.spec.ts` e o `gerar-orcamento.component.spec.ts` citam a palavra, sem usar o model
  nem as rotas de contrato; `app.routes.spec.ts` só ganha testes novos.
- **Documentação:** não — o guia de front já diz que os ícones são do Font Awesome; o pacote de marcas não muda a
  regra.

Teste que quebrar e não estiver no eixo de testes é regressão até prova em contrário.

## 3. Como validar o que foi feito

**Antes de começar:** rode as suítes abaixo e anote o resultado no Andamento (o `app.spec.ts` já falha,
"should render title").

| Critério | Teste que prova |
|---|---|
| CA-09 | `detalhe-contrato.component.spec.ts` — "deve mostrar ao prestador o resumo do contrato e o aviso de contato pelo WhatsApp (CA-09)" |

Falha hoje: a tela não existe. Também na suíte, sem critério próprio: a cliente vê o nome do prestador, o número
e o link `https://wa.me/55…?text=…` com a mensagem padrão (descrição cortada em 80 caracteres); o card do
WhatsApp continua no contrato encerrado e some sem `whatsappPrestador`; o aviso do prestador some no contrato
concluído e no cancelado; o rótulo e o tom da etiqueta de cada status; o nome padrão sem o nome da outra parte;
o erro com "Tentar novamente"; o "Voltar" de cada área. Em `app.routes.spec.ts`: o detalhe abre em
`/cliente/contratos/:id` e em `/prestador/contratos/:id`. Valores esperados escritos à mão (ex.:
"https://wa.me/5563999990002?text=…").

Comandos (Docker `node:22`, da raiz do projeto):

- `rtk docker run --rm --memory=1500m -v "$PWD/web":/app -w /app node:22 npx ng build` (depois, apagar
  `web/dist` pelo Docker, porque ele é criado como root)
- `rtk docker run --rm --memory=1500m -v "$PWD/web":/app -w /app node:22 npx ng test --watch=false`
- Busca de valores escritos à mão (seção 4 do guia de front) em `web/src/app/features/contrato`, que deve sair
  vazia.
- **Mutação manual:** o aviso do prestador em todo status; o aviso do prestador também para a cliente; o card do
  WhatsApp só nos contratos não encerrados; o link sem o 55 ou com o número formatado; a mensagem sem a
  descrição; a outra parte trocada (a cliente vendo o próprio nome); o "Voltar" da cliente indo para a home
  (7 mutantes; todos devem ser detectados).
- **Checagem manual** (do Juno, no navegador, desktop e celular, comparado com os desenhos; seed de demo rodado
  por `docker exec -e DEMO_SENHA=… contrataai-api-dev npm run seed:demo`): com a cliente de demo, abrir
  `/cliente/contratos/<id>` de cada contrato do seed (ids impressos pelo seed) e clicar em "Conversar no
  WhatsApp"; com o prestador de demo, abrir `/prestador/contratos/<id>` do contrato em andamento (com o aviso) e
  do concluído (sem o aviso); conferir os dois "Voltar".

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
