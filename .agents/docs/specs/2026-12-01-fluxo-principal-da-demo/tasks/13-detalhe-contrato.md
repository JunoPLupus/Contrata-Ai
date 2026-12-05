# Task: Detalhe do contrato

- **Status:** `concluída`
- **Criado em:** 2026-12-05
- **Atualizado em:** 2026-12-05 — concluída (aprovada pelo Juno)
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
- **Contrato aberto na área que não é o papel da pessoa nele** (ex.: o prestador do contrato em
  `/cliente/contratos/:id`, por URL digitada): a tela compara os ids do token (`idCliente`, `idPrestador`) com os
  do contrato e troca a URL para a área certa (`replaceUrl`, para o "voltar" do navegador não repetir o desvio).
  Quem é as duas partes, ou nenhuma reconhecível pelo token, fica na área da URL. Os ids do token saem de um método
  novo do `AuthService` (`getIdsUsuario`), que já lê o payload — descartados: a área da URL manda sempre (a tela
  mostra ao prestador a visão da cliente, com o nome dele como "outra parte"); erro quando a área não bate (beco sem
  saída para quem é parte do contrato) — Juno, na revisão da checagem manual, Q1, 2026-12-05.
- **Quem não é prestador abre `/prestador/contratos/:id`:** o `prestadorGuard` barra a área antes de a tela
  carregar, então o desvio acima não roda. O guard passa a mandar essa rota para `/cliente/contratos/:id` (e lá a
  tela confere o papel); as outras URLs da área continuam indo para `/cliente/home` — descartado: deixar o guard
  mandar tudo para a home (a pessoa não chega ao contrato dela) — Juno, na revisão, Q2, 2026-12-05.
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
  `NOME_SEM_PRESTADOR` da tela do pedido.
- **Contrato de outra pessoa (403) ou que não existe (404):** a tela vai para "Meus contratos" da área
  (`/<área>/contratos`, com `replaceUrl`, que tira o id da barra de endereço e do histórico). Até a 14 existir, essa
  URL cai no curinga da área ("Meus pedidos" ou o hub); com a 14, abre a lista sem mexer aqui. **Outros erros**
  (500, rede fora, e o id malformado, que a API hoje responde com 500): a mensagem "Não foi possível carregar o
  contrato." com "Tentar novamente", como a tela do pedido — descartados: a mensagem também para 403/404 (decisão
  da abertura; mostra o id de um contrato que a pessoa não pode ver); redirecionar em qualquer erro (perde o
  "Tentar novamente" na falha passageira); ir direto para a home e o hub (a 14 teria de voltar aqui) — Juno, na
  revisão, Q3 e Q4, 2026-12-05.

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
  - `web/src/app/core/services/auth.service.ts` (`getIdsUsuario`, entrou com a decisão da área errada)
  - `web/src/app/core/guards/prestador.guard.ts` e `prestador.guard.spec.ts` (entraram com a decisão Q2; o
    `app.routes.spec.ts` ganha o teste da rota)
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
403 e 404 indo para "Meus contratos" da área; o outro erro com "Tentar novamente"; o "Voltar" de cada área; o contrato aberto na área errada leva à área do papel
da pessoa nele (nos dois sentidos) e fica na área da URL quando o token não reconhece o papel. Em
`prestador.guard.spec.ts`: sem `idPrestador`, `/prestador/contratos/:id` vai para `/cliente/contratos/:id` e as
outras URLs da área continuam indo para a home. Em `app.routes.spec.ts`: o detalhe abre em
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
  (7 mutantes); o contrato na área errada sem trocar de área; a troca só no sentido cliente → prestador
  (9 mutantes); o guard mandando o contrato para a home; o 403 com a mensagem em vez de redirecionar; todo erro
  redirecionando; o redirecionamento para a área errada (13 mutantes; todos devem ser detectados).
- **Checagem manual** (do Juno, no navegador, desktop e celular, comparado com os desenhos; seed de demo rodado
  por `docker exec -e DEMO_SENHA=… contrataai-api-dev npm run seed:demo`): com a cliente de demo, abrir
  `/cliente/contratos/<id>` de cada contrato do seed (ids impressos pelo seed) e clicar em "Conversar no
  WhatsApp"; com o prestador de demo, abrir `/prestador/contratos/<id>` do contrato em andamento (com o aviso) e
  do concluído (sem o aviso); conferir os dois "Voltar"; com o prestador de demo, abrir `/cliente/contratos/<id>`
  de um contrato dele e ver a URL trocar para `/prestador/contratos/<id>`; com a cliente de demo, abrir
  `/prestador/contratos/<id>` e ver a URL trocar para `/cliente/contratos/<id>`.

A task só está concluída com todos os comandos passando e a evidência registrada no fechamento.
"Terminei" sem evidência não conta: se uma checagem não pôde ser feita, diga qual e por quê.

## 4. Andamento

- 2026-12-05 — iniciar: aprovada pelo Juno; branch `feat/juno/fluxo-principal-da-demo-13` criada a partir da `main` no commit de base `e7fa4bc7`.
- 2026-12-05 — base de achados da governança (2):

```text
.agents/docs/specs/2026-12-01-fluxo-principal-da-demo/spec.md [AVISO] md.criterio-lacuna critério: sequência com lacuna (CA-10); ok se foi removido numa atualização
.agents/skills/spec/SKILL.md [AVISO] governanca.skill-pendente pendência: skill 'adr' citada, ainda não existe
```

- 2026-12-05 — testes antes de começar (Docker `node:22`, `--memory=1500m`): `ng build` ok; `ng test` com 15 suítes
  passando e 1 falhando (`app.spec.ts`, "should render title", já registrada), 111 testes passando e 1 falhando.
- 2026-12-05 — implementada: dependência, model, service, tela e rotas; `ng build` ok, `ng test` com 16 suítes
  passando (a falha continua só a `app.spec.ts`), busca de valores escritos à mão vazia e mutação manual com os 7
  mutantes detectados.
- 2026-12-05 — checagem manual do Juno: o prestador de demo abriu `/cliente/contratos/<id>` e viu a visão da cliente
  (o próprio nome como outra parte e o card do WhatsApp). Decisão (Q1 B): a tela leva a pessoa à área do papel
  dela no contrato. Escopo atualizado (`auth.service.ts` entrou); `ng build` ok, `ng test` com 131 testes passando
  (só a `app.spec.ts` falhando) e mutação manual com 9 mutantes, todos detectados.
- 2026-12-05 — checagem manual do Juno: a cliente de demo, em `/prestador/contratos/<id>`, caiu em "Meus pedidos"
  (o `prestadorGuard` barra a área antes da tela). Decisão (Q2 B): o guard manda essa rota para
  `/cliente/contratos/:id`. Escopo atualizado (`prestador.guard.ts` e o spec dele); `ng build` ok, `ng test` com 133
  testes passando (só a `app.spec.ts` falhando), mutante 10 detectado. Conferido na API, com um token de dev de uma
  conta que não é parte: `GET /contratos/<id>` devolve 403.
- 2026-12-05 — checagem manual do Juno: as duas partes ok; uma conta sem vínculo viu "Não foi possível carregar o
  contrato." com o id na URL. Decisões Q3 A e Q4 A: 403 e 404 levam a "Meus contratos" da área (`replaceUrl`); os
  outros erros mantêm a mensagem. Conferido na API: id que não existe → 404; id malformado → 500 (bug da API, fora
  desta task). `ng build` ok, `ng test` com 136 testes passando (só a `app.spec.ts` falhando), mutantes 11 a 13
  detectados e os 9 da tela rodados de novo, todos detectados.
- 2026-12-05 — encerrada: aprovada pelo Juno; governança sem erro novo (2 antigos).

## 5. Fechamento

- **O que foi feito:** a tela do detalhe do contrato em `/cliente/contratos/:id` e `/prestador/contratos/:id`
  (um componente em `features/contrato/detalhe/`, com o perfil lido do `data.perfil` da rota da área): topo com
  "Voltar", "Meu contrato", o título e a etiqueta do status; card do resumo com a inicial e o nome da outra parte,
  a descrição, o valor, a data do aceite e o prazo; para a cliente, o card "WhatsApp do prestador" com o número e
  o "Conversar no WhatsApp" (`https://wa.me/55<dígitos>?text=<mensagem>`, aba nova); para o prestador, o aviso de
  que a cliente vai chamar, só fora de concluído e cancelado. `contrato.model.ts` reescrito pela resposta da API,
  com o `STATUS_CONTRATO`; `ContratosService.buscarPorId`; dependência `@fortawesome/free-brands-svg-icons`
  (^7.3.1) para o `faWhatsapp`. Aberta na área que não é o papel da pessoa no contrato, a tela troca para a área
  certa (`AuthService.getIdsUsuario` comparado com os ids do contrato); quem não é prestador e abre
  `/prestador/contratos/:id` é levado pelo `prestadorGuard` para `/cliente/contratos/:id`. Contrato de outra pessoa
  (403) ou que não existe (404) leva a "Meus contratos" da área (até a 14, o curinga leva a "Meus pedidos" ou ao
  hub); os outros erros mostram a mensagem com "Tentar novamente".
- **Arquivos alterados:** os previstos (com o `auth.service.ts`, o `prestador.guard.ts` e o `prestador.guard.spec.ts`,
  que entraram nas atualizações do escopo) e mais nenhum — criados `features/contrato/detalhe/detalhe-contrato.component.ts`,
  `.html`, `.scss` e `.spec.ts` e `core/services/contratos.service.ts`; alterados `core/models/contrato.model.ts`,
  `core/services/auth.service.ts`, `core/guards/prestador.guard.ts` e `.spec.ts`, `app.routes.ts`, `app.routes.spec.ts`, `web/package.json`, `web/package-lock.json` e esta task.
- **Decisões tomadas no caminho:**
  - O `data.perfil` fica na rota da área e a rota do detalhe é filha com caminho próprio, então o Angular não o
    herda no `snapshot.data`: a tela procura o perfil no `snapshot.pathFromRoot`.
  - Sem `descricaoSolicitacao` (pedido apagado), a mensagem do WhatsApp fica só "Olá, {nome}! Aceitei o seu
    orçamento no ContrataAí." (sem o "para:" vazio).
  - Cor da inicial pelos desenhos: o prestador visto pela cliente em azul (`--color-info-soft`, como no card do
    orçamento); a cliente vista pelo prestador em laranja (`--color-accent-muted`, texto navy).
  - O ícone do aviso do prestador é o `faCircleInfo`, o mesmo dos outros `.aviso--info` (o desenho sugere um "!").
  - Na revisão (checagem manual), Juno escolheu B na Q1: contrato aberto na área errada leva à área do papel da
    pessoa nele, com `replaceUrl`; quem é as duas partes, ou nenhuma pelo token, fica na área da URL. Motivo e
    descartados na seção 2, "Decisões".
  - Na revisão, Q2 B: quem não é prestador e abre `/prestador/contratos/:id` vai, pelo guard, para
    `/cliente/contratos/:id`; as outras URLs da área continuam indo para a home.
  - Na revisão, Q3 A e Q4 A: 403 e 404 levam a `/<área>/contratos` com `replaceUrl`; os outros erros mantêm a
    mensagem. O teste do erro, que usava 404, passou a usar 500 (mudança de propósito).
  - Na revisão, Q5 A: o id malformado (ex.: `…00sdf`) continua mostrando a mensagem, porque a API responde 500. O
    front não confere o formato do id (seria saber o formato do Mongo e duplicar a correção). A correção vai para
    uma task avulsa da API; com o 404, esta tela já redireciona sem mudar nada.
- **Testes antes de começar:** `ng build` ok; `ng test` com 15 suítes passando e 1 falhando (`app.spec.ts`, "should
  render title", já registrada): 111 testes passando e 1 falhando.
- **Testes no fim:** `ng build` ok; `ng test` com 16 suítes passando e 1 falhando (a mesma `app.spec.ts`): 136 testes
  passando e 1 falhando: os 21 novos de `detalhe-contrato.component.spec.ts`, os 3 novos de `app.routes.spec.ts` e
  o novo de `prestador.guard.spec.ts` (25 testes novos; 111 antes).
  Busca de valores escritos à mão em `web/src/app/features/contrato`: vazia. Mutação manual (só a suíte do detalhe,
  `--include src/app/features/contrato/**/*.spec.ts`), cada mutante detectado:
  1. aviso do prestador em todo status → "o aviso some no contrato concluído e no cancelado";
  2. aviso também para a cliente → "mostra o prestador, o número e o link do WhatsApp com a mensagem padrão";
  3. card do WhatsApp só nos não encerrados → "o card do WhatsApp continua no contrato concluído e no cancelado";
  4. link sem o 55 e, em outra rodada, com o número formatado → "mostra o prestador, o número e o link…" (as duas);
  5. mensagem sem a descrição → "a mensagem corta a descrição…" e "mostra o prestador, o número e o link…";
  6. outra parte trocada → 6 testes, entre eles o do CA-09;
  7. "Voltar" da cliente para a home → "“Voltar” leva a cliente ao pedido de origem";
  8. área errada sem trocar de área → os dois testes "… vai para a área do prestador/da cliente";
  9. troca só no sentido cliente → prestador → "a cliente do contrato, na área do prestador, vai para a área da
     cliente";
  10. guard mandando o contrato para a home (suítes do guard e das rotas) → "manda o contrato aberto na área do
      prestador para o mesmo contrato na área da cliente" e "contrato na área do prestador, sem idPrestador no
      token, abre na área da cliente";
  11. 403 com a mensagem em vez de redirecionar → "contrato de outra pessoa (403) leva a “Meus contratos” da
      cliente…";
  12. todo erro redirecionando → "com erro da API (500), mostra a mensagem e tenta de novo";
  13. redirecionamento sempre para a área da cliente → "contrato que não existe (404) leva a “Meus contratos”
      do prestador".
  Os mutantes 1 a 9 rodaram de novo depois da Q3/Q4, todos detectados. Na API, com token de dev de uma conta que
  não é parte: contrato de outra pessoa → 403; id que não existe → 404; id malformado → 500.
- **Evidência por critério:** CA-09 → teste "deve mostrar ao prestador o resumo do contrato e o aviso de contato pelo
  WhatsApp (CA-09)" passando (falharia sem a tela; a mutação 6 o derruba).
- **Checagens não feitas:** a checagem manual no navegador (desktop e celular, comparada com os desenhos) é do Juno;
  ele já conferiu as duas partes e achou três casos, corrigidos acima (área errada, guard, 403/404).
  O `contrataai-web-dev` já recompilou com a tela nova e o pacote de ícones (mesmo `node_modules`, montado da pasta
  `web/`), sem precisar reiniciar.
- **Ficou para depois:** chegar ao contrato pela tela do pedido (22) e a lista "Meus contratos" (14), com o "Voltar"
  dos dois perfis indo para ela (o 403/404 já aponta para ela). Task avulsa da API (Q5 A, a abrir pelo Juno): id
  malformado responde 404 em todas as rotas por id — hoje `GET /contratos/:id`, `/solicitacoes/:id`,
  `/orcamentos/:id` e `/solicitacoes/:id/orcamentos` respondem 500. Para o estacionamento: a mensagem do 403 diz
  "têm" em vez de "tem".
- **Commits entregues:**

  ```text
  chore(web): Adiciona os ícones de marcas do Font Awesome

  - @fortawesome/free-brands-svg-icons ^7.3.1, na versão das outras
    dependências do Font Awesome, para o ícone do WhatsApp.

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/13-detalhe-contrato.md
  ```

  Arquivos:
  - `web/package.json`
  - `web/package-lock.json`

  ```text
  feat(contrato): Adiciona a tela do detalhe do contrato

  - rotas /cliente/contratos/:id e /prestador/contratos/:id, a mesma
    tela, com o perfil vindo da rota da área;
  - resumo com a outra parte, a descrição, o valor, o aceite e o prazo;
  - a cliente vê o WhatsApp do prestador, com o link do wa.me e a
    mensagem padrão; o prestador vê o aviso de contato enquanto o
    contrato não está encerrado;
  - aberta na área que não é o papel da pessoa no contrato (URL
    digitada), troca para a área certa, pelos ids do token; quem não
    é prestador vai, pelo prestadorGuard, do contrato na área do
    prestador para o mesmo contrato na área da cliente;
  - contrato de outra pessoa (403) ou que não existe (404) leva a
    Meus contratos da área, sem deixar o id na URL;
  - contrato.model.ts pela resposta da API, com o STATUS_CONTRATO, e o
    ContratosService com a busca por id.

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/13-detalhe-contrato.md
  ```

  Arquivos:
  - `web/src/app/core/models/contrato.model.ts`
  - `web/src/app/core/services/contratos.service.ts`
  - `web/src/app/core/services/auth.service.ts`
  - `web/src/app/core/guards/prestador.guard.ts`
  - `web/src/app/core/guards/prestador.guard.spec.ts`
  - `web/src/app/features/contrato/detalhe/detalhe-contrato.component.ts`
  - `web/src/app/features/contrato/detalhe/detalhe-contrato.component.html`
  - `web/src/app/features/contrato/detalhe/detalhe-contrato.component.scss`
  - `web/src/app/features/contrato/detalhe/detalhe-contrato.component.spec.ts`
  - `web/src/app/app.routes.ts`
  - `web/src/app/app.routes.spec.ts`

  ```text
  docs(contrato): Fecha a task do detalhe do contrato

  - fechamento da task 13 com os testes de antes e depois e a mutação
    manual (13 mutantes, 13 detectados);
  - decisões da revisão: contrato na área errada leva à área do papel
    da pessoa nele, inclusive pelo prestadorGuard; 403 e 404 levam a
    Meus contratos da área.

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/13-detalhe-contrato.md
  ```

  Arquivos:
  - `.agents/docs/specs/2026-12-01-fluxo-principal-da-demo/tasks/13-detalhe-contrato.md`
