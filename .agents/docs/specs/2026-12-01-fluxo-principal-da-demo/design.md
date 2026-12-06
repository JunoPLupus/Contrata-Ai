# Design: Fluxo principal da demo

- **Spec:** [spec.md](spec.md)
- **Criado em:** 2026-12-01
- **Atualizado em:** 2026-12-05 — revisão da 16: WhatsApp opcional (vindo da 24) e entrada direta depois do cadastro

## Referências técnicas

- **ADRs aplicáveis:** `api/docs/adr/006-dtos-como-type.adoc`, `api/docs/adr/008-dtos-camadas-distintas.adoc`,
  `api/docs/adr/011-padronizacao-rotas-http.adoc`, `api/docs/adr/013-agregado-orcamento-e-aceite.adoc`
- **Guias do projeto:** `.agents/docs/guides/testing.md`; novo `.agents/docs/guides/front.md` (task 03)
- **Contratos existentes:** Swagger de `GET /solicitacoes`, `GET /solicitacoes/{id}`, `GET /solicitacoes/{id}/orcamentos`, `GET /contratos`, `GET /contratos/{id}`
  e `PATCH /orcamentos/{id}/aceitar`; `PATCH /solicitacoes/{id}` (cancelamento, task 21)
- **Externas:** `@fortawesome/angular-fontawesome` (versão compatível com Angular 21, conferida na task 02);
  `@ng-select/ng-select` (versão compatível com Angular 21, conferida na task 17); link de conversa do WhatsApp (`https://wa.me/<número>?text=<mensagem>`)

## 1. Decisões técnicas

### Fechadas

- Estilos com **variáveis CSS** (`var(--…)`), seguindo o `:root` atual; variável Sass só para breakpoints de
  `@media`; nenhuma cor, espaçamento ou raio escrito à mão nas telas — descartado: variáveis Sass em tudo (um
  `@use` por arquivo e valor fixo no build) — conversa de 2026-12-01.
- Estilos globais **em arquivos por assunto** (`_variaveis`, `_botoes`, `_formularios`, `_cards`, `_navbar`…),
  e o `styles.scss` só importa — descartado: um arquivo global único — conversa de 2026-12-01.
- Botão, campo e card são **classes globais** nos elementos nativos; abas, menu suspenso e estado vazio são
  **componentes** standalone — descartado: tudo como componente (campo exigiria `ControlValueAccessor`) —
  conversa de 2026-12-01.
- **Exceção ao campo como classe:** o campo de seleção é o componente do **`ng-select`**, com o tema
  sobrescrito pelas variáveis num `_select.scss` global (o `.campo__caixa` em volta continua igual); grupos
  pelo `groupBy` das subcategorias aninhadas que o `GET /categorias` já devolve, pesquisa sem acento por
  função de busca própria, e só as subcategorias escolhíveis — descartados: componente próprio sobre o
  Angular CDK (pesquisa, grupos e teclado por nossa conta) e `@angular/aria` (developer preview) — conversa
  de 2026-12-02.
- **Quantidade de orçamentos** contada em lote: o `BuscarSolicitacoesClienteLogadoUseCase` busca os pedidos
  da cliente e chama um método novo do repositório de orçamentos, `contarPorIdsSolicitacao(ids)`, uma
  agregação (`$match` por `id_solicitacao` em `$in`, que usa o índice existente, e `$group` contando por
  solicitação) que devolve só as quantidades; pedido fora do resultado tem 0. Sempre 2 consultas, qualquer
  que seja o número de pedidos. Todos os status contam (no pedido encerrado ou cancelado, conta os que ele
  recebeu) — descartados: um pedido por vez com o `buscarPorIdSolicitacao` (1 + N consultas trazendo
  orçamentos inteiros só para contar; decisão de 2026-12-03, reaberta na abertura da task 19); `countDocuments`
  por pedido (1 + N idas); `find` com `$in` contando em memória (traz os documentos inteiros); `$lookup` no
  repositório de solicitação (1 consulta, mas o repositório de solicitação passaria a conhecer a coleção de
  orçamentos, outro agregado); contador guardado no pedido (schema novo, migração e escrita dupla a cada
  orçamento) — conversa de 2026-12-04.
- **Cores com contraste** por variáveis: texto do botão primário em `--color-navy` sobre o laranja; título da página, aba ativa, item ativo do menu
  e nome do logo num azul-índigo novo (#13136F);
  etiqueta com tons por significado (`--info` aberto, `--sucesso` aceito, `--erro` cancelado, nova), aplicados
  também no hub — task 18, conversa de 2026-12-03.
- A tela do pedido (11) busca o pedido em `GET /solicitacoes/:id`, que já existe, além dos orçamentos —
  conversa de 2026-12-03.
- Nomes na API buscados **um por item** (orçamento/contrato → prestador → usuário), no padrão do
  `BuscarContratoPorIdUseCase` — descartado: busca em lote (métodos novos nos repositórios; vai para o
  estacionamento, junto do nome próprio do prestador) — conversa de 2026-12-01.
- **Orçamentos encerrados na lista do pedido** numa task de API própria (20), que bloqueia a 11: o filtro do
  `BuscarOrcamentosDaSolicitacaoUseCase` passa a aceitar `encerrado`, além de `pendente` e `aceito` —
  descartado: a mudança dentro da 11 (a task misturaria API e tela) — abertura da 11, Q5, 2026-12-04.
- O front acha o contrato **pelo `idContrato` que a API devolve**: na resposta do aceite (`PATCH
  /orcamentos/{id}/aceitar`, o contrato que o aceite acabou de criar) e no orçamento aceito da lista do pedido
  (`GET /solicitacoes/{id}/orcamentos`, uma busca a mais por pedido, o contrato da solicitação); campo
  opcional, só acrescentado (task 25) — descartados: procurar em `GET /contratos` (monta o resumo de todos os
  contratos da pessoa, 2 + 5 consultas por contrato, para achar um; era a decisão de 2026-12-01); o
  `idContrato` só no aceite (o "Ver contrato" continuaria pagando a lista); devolver o contrato no lugar do
  orçamento no aceite (quebra a resposta de hoje) — abertura da 22, Q4, 2026-12-05.
- O front **filtra os contratos pelo perfil ativo** — descartado: filtro `?papel=` na API (estacionado) —
  conversa de 2026-12-01.
- **Perfil ativo = área da rota** (`/cliente/…` ou `/prestador/…`): as telas de contrato são as mesmas nas duas
  áreas e recebem o perfil pela rota — descartado: guardar o perfil no `localStorage` (estado a mais para
  sincronizar) — proposta do design, 2026-12-01.
- Campos novos nas respostas da API são **opcionais e só acrescentados**, montados no use-case como o
  `whatsappPrestador` (tipo `Entidade & { … }`) — descartado: DTO de leitura novo por rota — padrão vigente.
- **Cancelar o pedido** usa o `PATCH /solicitacoes/{id}` de hoje com `{ status: 'cancelada' }`: a API já
  aceita só `aberta → cancelada`, confere a dona (403) e passa os orçamentos `pendente` a `encerrado` — sem
  mudança na API. No 422 (transição inválida), o front mostra a mensagem da spec em vez da `message` da API;
  nos outros erros, uma mensagem padrão — descartado: mudar a mensagem na API (task a mais antes da demo) —
  rodada de 2026-12-05.
- "Mudar perfil" fica **escondido** quando o token não tem `idPrestador` (o menu suspenso mostra só "Sair") —
  descartado: mostrar desabilitado com dica (opção que não leva a lugar nenhum) — conversa de 2026-12-01.
- A área `/prestador` ganha um guard: sem `idPrestador` no token, volta para `/cliente/home` — descartado:
  só esconder o item (pela URL a cliente ainda caía no 403 do hub) — revisão da task 02, 2026-12-02.

### Em aberto

nada

### ADR novo?

não

## 2. Mudanças no modelo e na API (antes → depois)

### Domínio (`api/src/domain/`)

| Item | Antes | Depois |
|---|---|---|
| `BuscarSolicitacoesClienteLogadoUseCase` | devolve `Solicitacao[]` | devolve cada solicitação com `qtdOrcamentos?` |
| `BuscarOrcamentosDaSolicitacaoUseCase` | devolve `Orcamento[]` só `pendente` e `aceito` | devolve cada orçamento com `nomePrestador?` (07) e também os `encerrado` (20); o `aceito` com `idContrato?` (25) |
| `AceitarOrcamentoUseCase` | devolve o orçamento aceito; descarta o contrato criado | devolve o orçamento aceito com `idContrato` (25) |
| `BuscarContratosDoUsuarioUseCase` | devolve `Contrato[]` | devolve cada contrato com `descricaoSolicitacao?`, `valorEstimado?`, `nomeCliente?`, `nomePrestador?` |
| `BuscarContratoPorIdUseCase` | contrato + `whatsappPrestador?` | + os mesmos campos de resumo |

### Infra (`api/src/infra/`)

| Item | Antes | Depois |
|---|---|---|
| repositório de orçamentos | busca por solicitação, prestador e id | + `contarPorIdsSolicitacao(ids)`: quantidade por solicitação, numa agregação |
| repositório de contratos | busca por id, cliente e prestador | + `buscarPorIdSolicitacao(id)`: o contrato do pedido (um por pedido: o aceite encerra a solicitação), ou `null` (25) |
| seed de demo | solicitação aberta + orçamento pendente | + três solicitações `encerrada`, cada uma com orçamento `aceito` e contrato (`concluido`, `cancelado` e `em_andamento`) entre a cliente e o prestador de demo |

### HTTP (`api/src/http/`)

| Rota | Antes | Depois | Compatível? |
|---|---|---|---|
| `GET /solicitacoes` | `SolicitacaoResposta[]` | + `qtdOrcamentos` | sim (só acrescenta campo opcional) |
| `GET /solicitacoes/:id/orcamentos` | `OrcamentoResposta[]` (`pendente` e `aceito`) | + `nomePrestador`; + itens `encerrado`; + `idContrato` no `aceito` | sim (campos opcionais; status que o enum já tem) |
| `PATCH /orcamentos/:id/aceitar` | `OrcamentoResposta` | + `idContrato` | sim (só acrescenta campo opcional) |
| `GET /contratos` | `ContratoResposta[]` | + `descricaoSolicitacao`, `valorEstimado`, `nomeCliente`, `nomePrestador` | sim (só acrescenta campos opcionais) |
| `GET /contratos/:id` | `ContratoResposta` | + os mesmos campos | sim (só acrescenta campos opcionais) |

## 3. Impacto

**Quem usa o que muda:**

| Item alterado | Quem usa | O que acontece com quem usa |
|---|---|---|
| retorno dos cinco use-cases | controllers de solicitação, orçamento e contrato, mappers de resposta | mappers passam a copiar os campos novos; testes dos mappers ganham os campos |
| layouts `logado` e `prestador` | todas as rotas logadas do `web/` | trocados por um layout único (task 04) |
| telas Finanças e Mensagens | rotas e menu do prestador | removidas (task 01) |
| home da cliente (`pedidos.mock.ts`) | só a própria home | reescrita com dados reais (task 10) |
| cores de `.btn--primario`, `.pagina__titulo`, aba ativa e tons da `.etiqueta` | todas as telas da base | mudam juntas (task 18); hub passa a azul no pedido aberto |

### Impacto

- **Contrato da API:** sim — cinco respostas ganham campos opcionais (Swagger e `api/docs/Rotas.md`).
- **Banco:** não — só o seed de demo cria documentos novos; uma agregação de leitura nova usa o índice que
  já existe e a busca do contrato pela solicitação é só leitura; nenhum campo ou índice muda.
- **Front:** sim — estilos globais, Font Awesome, layout único, componentes de abas e estado vazio, campo de
  seleção (`ng-select`, dependência nova), 4 telas novas e remoção de 2.
- **Permissões e segurança:** não — as rotas mantêm as checagens atuais (dono da solicitação; parte do contrato).
- **Testes existentes que mudam de propósito:** sim — specs das 3 telas consertadas (migração de estilo e
  ícones, comportamento igual) e dos layouts removidos.
- **Documentação:** sim — guia `.agents/docs/guides/front.md` (novo), Swagger e `Rotas.md`.

## 4. Riscos

| Risco | Como evitar |
|---|---|
| Migração de estilos quebrar as 3 telas prontas (CA-15) | specs atuais dessas telas rodam verdes antes e depois; conferência manual no navegador |
| Prestador ou usuário apagado deixa o nome sem resolver | campos opcionais: o item vem sem o nome, a tela mostra o restante |
| `ng-select` sem versão para o Angular 21, ou difícil de testar no Vitest | a task 17 confere a versão e um teste de abrir, pesquisar e escolher antes de migrar as telas; se falhar, para e volta para decisão |
| Prazo: 25 tasks até 2026-12-13 (meta; entrega em 2026-12-15) | tasks de API (07–09, 19, 20, 23, 25) independentes do front, podem andar junto das telas |

## 5. Estratégia de testes

- **Unitários (API):** os cinco use-cases (o aceite devolvendo o `idContrato` do contrato criado; o aceito da lista com o
  `idContrato` e os outros sem) (quantidade: zero, alguns, de todos os status) (nome/resumo presentes; prestador ou usuário ausente → campo ausente) e
  os mappers de resposta.
- **Integração (API):** métodos novos de repositório (a contagem de orçamentos em lote; o contrato pela solicitação) e o seed de demo
  criando os contratos concluído, cancelado e em andamento. A API não tem teste de rota: as respostas com os campos novos são provadas nos
  unitários do use-case e do controller.
- **Front (Vitest via `ng test`):** API simulada com `HttpTestingController`, sem `detectChanges()` manual (só
  `whenStable()`), como nas telas consertadas; um teste por `CA-NN` da tela.
- **Códigos HTTP dos critérios:** CA-22 → 201 no cadastro com e sem o número (com ele,
  guardado; formato inválido, 422 do VO de telefone); CA-24 → 422 (`OperacaoNaoPermitidaError`, mensagens da spec) no pedido e no orçamento; CA-07 → 422 do aceite (`Só é possível aceitar um orçamento com status
  'pendente'.`), mensagem mostrada como veio; CA-21 → 422 do `PATCH /solicitacoes/{id}` (`Transição de
  status inválida: 'encerrada' → 'cancelada'.`), com a mensagem da spec no lugar da da API; demais critérios
  são 200.
- **Campo de seleção (CA-17):** abrir, digitar com e sem acento (subcategoria e categoria), escolher e enviar
  o pedido com o `idCategoria` da subcategoria; título de grupo não escolhível; aviso de nada encontrado.
- **Mutação manual:** função de busca (acento, nome da categoria), filtro das abas (status de cada aba), filtro de contratos por perfil, bloqueio do aceite
  sem ciência, cadastro sem guardar o WhatsApp, pedido e orçamento aceitos sem WhatsApp, janela do WhatsApp sem
  seguir o envio, cancelar sem confirmação, confirmação sem a quantidade de
  orçamentos, "Cancelar pedido" fora do pedido aberto.
- Valores esperados escritos à mão; nunca comparar a saída com o mesmo mapper que a gera.

## 6. Tasks

- [01 — Remover as telas Finanças e Mensagens](tasks/01-remover-telas-inventadas.md) — bloqueada por: nenhuma — cobre: nenhum
- [02 — Font Awesome nas telas do fluxo](tasks/02-font-awesome.md) — bloqueada por: 01 — cobre: CA-15
- [03 — Estilos globais por assunto e guia de front](tasks/03-estilos-globais.md) — bloqueada por: 02 — cobre: CA-15
- [04 — Layout único com menu superior e menu suspenso do avatar](tasks/04-layout-unico.md) — bloqueada por: 03 — cobre: CA-13
- [05 — Componente de estado vazio](tasks/05-estado-vazio.md) — bloqueada por: 03 — cobre: nenhum
- [06 — Componente de abas](tasks/06-abas.md) — bloqueada por: 03 — cobre: nenhum
- [07 — API: nome do prestador nos orçamentos do pedido](tasks/07-nome-prestador-orcamentos.md) — bloqueada por: nenhuma — cobre: CA-03
- [08 — API: resumo nos contratos](tasks/08-resumo-contratos.md) — bloqueada por: nenhuma — cobre: CA-11
- [09 — Seed de demo com contratos em vários status](tasks/09-seed-contratos-demo.md) — bloqueada por: nenhuma — cobre: CA-14
- [10 — Meus pedidos](tasks/10-meus-pedidos.md) — bloqueada por: 04, 05, 06, 18, 19 — cobre: CA-01, CA-02, CA-16
- [11 — Tela do pedido com os orçamentos](tasks/11-tela-do-pedido.md) — bloqueada por: 07, 10, 20 — cobre: CA-03, CA-04, CA-18
- [12 — Aceite com aviso de pagamento](tasks/12-aceite.md) — bloqueada por: 11 — cobre: CA-05, CA-07
- [13 — Detalhe do contrato](tasks/13-detalhe-contrato.md) — bloqueada por: 08, 23 — cobre: CA-09
- [14 — Meus contratos](tasks/14-meus-contratos.md) — bloqueada por: 08, 13 — cobre: CA-11, CA-12
- [15 — Limpar o que foi inventado no login](tasks/15-limpar-login.md) — bloqueada por: nenhuma — cobre: nenhum
- [16 — Limpar o que foi inventado no cadastro](tasks/16-limpar-cadastro.md) — bloqueada por: nenhuma — cobre: CA-22
- [17 — Campo de seleção com pesquisa e grupos](tasks/17-campo-de-selecao.md) — bloqueada por: 03 — cobre: CA-15, CA-17
- [18 — Cores da base visual com contraste](tasks/18-cores-da-base.md) — bloqueada por: 06 — cobre: CA-15
- [19 — API: quantidade de orçamentos nos pedidos da cliente](tasks/19-quantidade-orcamentos-pedidos.md) — bloqueada por: nenhuma — cobre: CA-01
- [20 — API: orçamentos encerrados na lista do pedido](tasks/20-orcamentos-encerrados-pedido.md) — bloqueada por: nenhuma — cobre: CA-18
- [21 — Cancelar o pedido](tasks/21-cancelar-pedido.md) — bloqueada por: 22 — cobre: CA-19, CA-20, CA-21
- [22 — Tela do pedido leva ao contrato](tasks/22-pedido-leva-ao-contrato.md) — bloqueada por: 12, 13, 25 — cobre: CA-06, CA-08
- [23 — API: WhatsApp obrigatório](tasks/23-whatsapp-obrigatorio-api.md) — bloqueada por: nenhuma — cobre: CA-22, CA-24
- [24 — Janela que pede o WhatsApp no pedido e no orçamento](tasks/24-janela-whatsapp.md) — bloqueada por: 22, 23 — cobre: CA-23
- [25 — API: idContrato no aceite e no orçamento aceito do pedido](tasks/25-id-contrato-aceite.md) — bloqueada por: nenhuma — cobre: CA-06, CA-08

Notas da lista:

- **04:** o cabeçalho atual (`header-logado`) sai inteiro, com "Explorar", "Favoritos" e os botões de
  notificações e mensagens; o menu do prestador perde "Cadastrar Serviço" e "Configurações" (rota inexistente);
  guard da área `/prestador` (decisão fechada acima).
- **10:** saem "Histórico", "Dica ServiFlow", "Conversas recentes", o id no card e o "6" no avatar do pedido.
  Depende da 19: o card sempre mostra a quantidade, que a API manda em todo pedido — descartado: não esperar
  a 19 e mostrar a quantidade só quando ela viesse (decisão de 2026-12-03, revista na abertura da 10, com a 19
  já concluída: o caso sem o campo não acontece mais) — conversa de 2026-12-04. O desenho do Juno de
  2026-12-03 é a referência visual.
- **11:** a tela do pedido mostra a descrição completa, a categoria, o status e a data no topo e os
  orçamentos abaixo, cada um com o estado e a janela de detalhes; o aceite (12) só aparece no pedido aberto;
  o link "Ver contrato" do pedido aceito entra na 13 (CA-08). A categoria sai do `GET /categorias` que o
  front já chama no pedido geral (pais com as subcategorias aninhadas), procurando o `idCategoria` do pedido
  entre as subcategorias — sem mudança na API; sem achar, a tela não mostra a categoria — descartado: a API
  devolver o nome no pedido (mudança de contrato para uma tela só) — rodada de 2026-12-05, Q5. O desenho do
  Juno de 2026-12-05 é a referência visual.
- **12:** pelo desenho do Juno de 2026-12-05: o botão "Aceitar orçamento" fica em cada card disponível e na
  janela de detalhes do orçamento; acima da lista do pedido aberto, a faixa informativa "Apenas um orçamento
  pode ser aceito por pedido. Ao aceitar um, os demais orçamentos disponíveis são encerrados
  automaticamente."; o aviso de pagamento abre numa janela sobre a tela (indicação do Juno, a confirmar na
  abertura da 12).
- **13:** só a tela do detalhe do contrato, nas duas áreas: resumo, o link do WhatsApp do prestador para a
  cliente (com a mensagem padrão; o número sempre existe, pela 23) e o aviso para o prestador (CA-09); testada
  abrindo a URL do contrato direto. Referência visual: o desenho do Juno, feito antes da abertura. Dividida da
  antiga 13 para caber numa revisão — descartado: uma task só (tela nova e mudanças na tela do pedido
  juntas) — conversa de 2026-12-05.
- **22:** a tela do pedido leva ao contrato: depois do aceite, a cliente vai ao detalhe do contrato no lugar da
  recarga da tela (CA-06), e o card do aceito ganha o botão "Ver contrato" (CA-08; desenho do Juno de
  2026-12-05); o id do contrato vem da API: na resposta do aceite e no orçamento aceito da lista (25). Sem
  `GET /contratos`.
- **21:** só front, na tela do pedido (11 e 12): o botão no cabeçalho, a confirmação numa `app-janela` (a
  mesma da 12) e a recarga da tela, como no aceite. "Bloqueada por: 22" é só a ordem (rodada de 2026-12-05,
  Q2: o fluxo principal primeiro, que agora termina na 22); tecnicamente ela não depende da 13 nem da 22.
- **23:** o `CadastrarClienteUseCase` (usado pelo `POST /clientes` e pelo `POST /clientes-prestadores`) passa a
  receber e guardar o `whatsapp` quando vier, validado pelo VO de telefone (formato inválido → 422), sem
  exigi-lo; o `UsuarioCadastroDTO` ganha o campo, opcional. Cadastrar solicitação e cadastrar orçamento
  conferem o `whatsapp` do usuário logado (`OperacaoNaoPermitidaError`, 422, com as mensagens da spec). O seed
  de demo ganha uma conta (cliente e prestador) sem WhatsApp. A 23 cobre a parte da API do CA-22 (guardar e
  não exigir); a tela é da 24. Feita antes da 13, enquanto o Juno desenha a tela do contrato (rodada de
  2026-12-05). Começou com o WhatsApp obrigatório no cadastro e mudou na execução (decisão do Juno,
  2026-12-05).
- **24:** só front: antes de enviar o pedido
  geral e o orçamento, a tela confere o `whatsapp` do `GET /clientes`; sem ele, abre uma `app-janela` com o
  campo, salva por `PUT /clientes` e segue o envio. "Bloqueada por: 22" é
  só a ordem: o fluxo principal primeiro (rodada de 2026-12-05, Q5).
- **16:** além da limpeza, a tela de cadastro cobre a parte dela do CA-22: o campo vira "WhatsApp (opcional)"
  (sai o `Validators.required`) e o cadastro sem número segue, sem mandar o campo. Veio da 24 na revisão da 16
  (decisão do Juno, 2026-12-05) — descartado: deixar na 24, junto da janela. Até a 24 ficar pronta, conta nova
  sem número recebe o 422 da 23 ao fazer pedido ou orçamento (risco aceito pelo Juno). Também na revisão:
  depois do cadastro, a tela entra com o mesmo e-mail e senha e leva à área do perfil escolhido no seletor
  (Cliente → `/cliente/home`, Prestador → `/prestador/hub`; a conta nova tem as duas); se só a entrada falhar,
  vai para o login — descartados: deixar para uma task avulsa (mais um ciclo, perto da demo) e o destino pelo
  token (sempre o hub, porque toda conta nova tem `idPrestador`) — decisão do Juno, 2026-12-05.
- **25:** só API, antes da 22 (abertura da 22, Q4, 2026-12-05): o `AceitarOrcamentoUseCase` devolve o
  orçamento com o `idContrato` do contrato que o `CriarContratoUseCase` já devolve; o
  `BuscarOrcamentosDaSolicitacaoUseCase` acrescenta o `idContrato` ao orçamento `aceito`, pelo método novo
  `buscarPorIdSolicitacao` do repositório de contratos (uma busca por pedido, só quando há aceito); mappers,
  Swagger e `Rotas.md`. Cobre a parte da API do CA-06 e do CA-08; a tela é da 22.
- **15:** o campo de senha mostra o contorno do navegador dentro da caixa: o SCSS do login só zera borda e
  contorno de `input[type='email']`. Os campos do login passam a usar o `.campo__controle`.
- **17:** feita antes das telas 10 a 14 (pedido do Juno, para as telas novas já nascerem com o campo); migra os
  dois campos de categoria do pedido geral (viram um) e a unidade do prazo de fazer orçamento.
- **18:** conferida na vitrine e nas telas já migradas (CA-15); só variáveis, classes globais, o componente de
  abas e as etiquetas do hub.
