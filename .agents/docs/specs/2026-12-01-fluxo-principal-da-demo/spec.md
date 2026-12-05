# Spec: Fluxo principal da demo

- **Status:** `em andamento`
- **Criado em:** 2026-12-01
- **Atualizado em:** 2026-12-05 — aprovada pelo Juno (reaprovação; task já iniciada: 01 (concluída), 02 (concluída), 03 (concluída), 04 (concluída), 05 (concluída), 06 (concluída), 07 (concluída), 08 (concluída), 09 (concluída), 10 (concluída), 11 (concluída), 12 (concluída), 17 (concluída), 18 (concluída), 19 (concluída), 20 (concluída), 23 (em andamento))
- **Aprovada em:** 2026-12-05, pelo Juno
- **Encerrada em:** em aberto
- **Requisitos relacionados:** RF01, RF13, RF15, RF16; UC01, UC09, UC12, UC13, UC15, UC17 e UC18 de `docs/requisitos-e-casos-de-uso.md`
- **Substitui / substituída por:** não se aplica

## Referências de produto

- `docs/requisitos-e-casos-de-uso.md` — RF13 e UC13 (aviso de pagamento com confirmação de ciência), UC12
  (aceitar orçamento), RF15 e UC15 (WhatsApp do prestador liberado no aceite), RF16 e UC17 (cancelar a
  solicitação antes do aceite), RF01 e UC01 (cadastro, com o "telefone/WhatsApp" no passo 7).
- Conversa de 2026-12-01: prazo estendido pelo professor até 2026-12-10 à noite; escopo cortado ao fluxo
  principal; as telas são implementadas direto no código, sem ferramenta de design.
- Conversa de 2026-12-03: prazo estendido de novo, até 2026-12-15; meta do Juno de terminar até 2026-12-13,
  para testar com algumas pessoas e não deixar o deploy para o último dia.
- Desenho de "Meus pedidos" feito pelo Juno em 2026-12-03 (abas, card com a quantidade de orçamentos na cor
  do status, estado vazio, botão flutuante) e as cores que ele testou: texto e ícone dos botões em azul
  escuro sobre o laranja, por causa do contraste ruim do branco sobre o laranja; título, aba ativa, item ativo
  do menu e nome do logo em azul-índigo (#13136F).
- Referência visual das abas de "Meus contratos": abas com ícone e rótulo e um traço sob a aba ativa (imagem
  enviada pelo Juno em 2026-12-01), no estilo visual do próprio ContrataAí.

## 1. Problema e objetivo

### Problema

O front foi gerado por IA e inventou telas, textos e regras. Só o começo do fluxo funciona com dados reais
(pedido geral, hub do prestador e envio do orçamento). Depois do envio do orçamento a cliente não tem como ver
os orçamentos, aceitar nem chegar ao WhatsApp do prestador, e nenhum dos dois lados vê o contrato. Os dois
perfis usam layouts diferentes (menu superior × lateral), os ícones são emojis soltos e os estilos se repetem
tela a tela.

### Objetivo

Um fluxo de ponta a ponta, com dados reais e visual consistente, para a apresentação de 2026-12-15: a cliente
faz um pedido geral, prestadores orçam, a cliente aceita um orçamento confirmando o aviso de pagamento, o
contrato mostra o WhatsApp do prestador, e os dois lados acompanham os contratos.

Ao final, isto é verdade:

1. Os dois perfis usam o mesmo layout, com menu superior, ícones de uma biblioteca única e componentes
   visuais compartilhados.
2. A cliente vê os pedidos dela com a quantidade de orçamentos recebidos e, em cada pedido, a descrição
   completa e os orçamentos com o nome do prestador.
3. A cliente aceita um orçamento só depois de confirmar ciência do aviso de pagamento, e chega ao contrato
   com o WhatsApp do prestador em um link que abre a conversa.
4. Cliente e prestador veem os próprios contratos, separados em ativos e encerrados.

| Comportamento | Hoje | Depois |
|---|---|---|
| Layout dos perfis | cliente com menu superior, prestador com menu lateral | um layout só, menu superior |
| "Mudar perfil" e "Sair" | soltos no fim da página da cliente | menu suspenso do avatar, nos dois perfis |
| Ícones | emojis e caracteres soltos | biblioteca de ícones única |
| Home da cliente ("Meus pedidos") | dados de exemplo e blocos inventados (dica, conversas, histórico) | os pedidos reais da cliente |
| Quantidade de orçamentos | não aparece | no card de cada pedido |
| Orçamentos do pedido | botão "Ver orçamentos" não faz nada | tela do pedido (descrição completa, status, data) com os orçamentos: nome do prestador, valor, prazo e descrição, e o aceite |
| WhatsApp no cadastro | a tela pede o número como obrigatório, mas a API o descarta | opcional; guardado na conta quando informado |
| Pedido e orçamento sem WhatsApp | aceitos | a tela pede o número antes de enviar; a API recusa sem ele |
| Cancelar o pedido | só pela API | "Cancelar pedido" na tela do pedido aberto, com confirmação |
| Contrato | não existe tela | detalhe do contrato e "Meus contratos" nos dois perfis |
| Finanças e Mensagens (prestador) | telas inventadas no menu | removidas |
| Perfil e Meus serviços (prestador) | no menu, com defeitos | fora do menu até serem consertadas |

## 2. Escopo

### Entra

- Base visual: cores e medidas padronizadas, componentes compartilhados (botão, campo, card, abas, estado
  vazio), biblioteca de ícones única, layout único com menu superior, migração das três telas já consertadas
  (pedido geral, hub do prestador, fazer orçamento) e remoção dos estilos que ficarem sem uso nelas; um guia
  curto de front registrando esse padrão.
- Cores da base visual com contraste: texto e ícone dos botões em azul escuro sobre o laranja (sem branco
  sobre o laranja); título da página, aba ativa, item ativo do menu e nome do logo em azul-índigo; tons da etiqueta de status iguais em todas as telas: aberto em azul, aceito em
  verde e cancelado em vermelho.
- Campo de seleção próprio da base visual, com a lista aberta no visual do sistema (não a do navegador). No
  pedido geral, categoria e subcategoria viram um campo só, pesquisável, com as categorias como títulos de
  grupo e só as subcategorias escolhíveis; a unidade do prazo de fazer orçamento usa o mesmo campo, sem
  pesquisa.
- Menu da cliente: "Meus pedidos" e "Meus contratos". Menu do prestador: "Pedidos" e "Meus contratos". Nos
  dois, "Mudar perfil" e "Sair" ficam num menu suspenso que abre ao clicar no avatar (círculo com a inicial
  do nome).
- "Meus pedidos" da cliente com os pedidos reais, nas abas "Em aberto" e "Encerrados": descrição resumida,
  status, data e a quantidade de orçamentos recebidos; o card inteiro é clicável e leva à tela do pedido,
  em qualquer status; o atalho para um novo pedido continua na tela, fora do menu.
- Tela do pedido: a descrição completa, a categoria, o status e a data do pedido e, abaixo, os orçamentos
  (nome do prestador, valor, prazo, o começo da descrição e o estado de cada um: disponível, aceito ou
  encerrado); cada orçamento abre uma janela com a descrição completa e a data de envio; aceite com o aviso de pagamento e confirmação de ciência,
  só no pedido aberto; depois do aceite, a cliente vai direto ao contrato; no pedido com orçamento aceito, o
  aceito aparece destacado, com o link "Ver contrato"; no pedido cancelado, os orçamentos aparecem só para
  leitura; no pedido aberto, a cliente cancela o pedido, com confirmação.
- WhatsApp só quando precisa: no cadastro o número é opcional e fica guardado quando informado; quem não tem
  número e tenta fazer um pedido ou enviar um orçamento informa o número numa janela, e o envio segue; a API
  recusa pedido e orçamento de quem não tem número.
- Detalhe do contrato: para a cliente, o WhatsApp do prestador como link que abre a conversa, com uma mensagem
  padrão curta; para o prestador, o aviso de que a cliente vai entrar em contato pelo WhatsApp.
- "Meus contratos" nos dois perfis, com as abas "Ativos" e "Encerrados".
- A API passa a informar a quantidade de orçamentos em cada pedido da lista de pedidos da cliente, o nome do
  prestador na lista de orçamentos de um pedido (que passa a trazer também os orçamentos encerrados pelo
  aceite ou pelo cancelamento do pedido) e um resumo em cada contrato da lista de contratos (descrição
  do pedido, nome da outra parte e valor do orçamento).
- Os dados de demo passam a incluir também contratos entre a cliente e o prestador de demo: um concluído, um
  cancelado e um em andamento.
- Remoção das telas Finanças e Mensagens.
- Limpeza do que foi inventado no login e no cadastro: botões de entrar com Google e Apple, o número de
  prestadores ativos, e os textos e exemplos que citam outra marca ou e-mail corporativo.

### Fica fora

- Busca de prestadores e pedido direto.
- Avaliação.
- Concluir, cancelar, atualizar status e pedir extensão de prazo do contrato.
- Nome da categoria no card da lista de pedidos (a tela do pedido mostra).
- Consertar as telas Perfil e Meus serviços do prestador.
- Defeitos de comportamento do cadastro além do WhatsApp (cadastro sempre como cliente e prestador): a limpeza
  do cadastro só remove o que foi inventado.
- Tela de editar o perfil: o número que falta é pedido só na janela do pedido e do orçamento.
- Redesenho completo a partir de um desenho no Figma (próximo semestre). Esta spec faz só um redesenho básico,
  dentro da base visual: padronizar o visual das telas do fluxo e ajustes pontuais (campo de seleção,
  espaçamento, altura do botão).
- Skill de front (só o guia curto entra).
- Liberar o WhatsApp da cliente para o prestador.
- Notificar os prestadores do cancelamento do pedido (UC17, passo 7) e o cancelamento por atraso do serviço,
  que é do contrato (RF17, UC18).
- Editar a descrição do pedido.

## 3. Decisões de produto

### Fechadas

- O fluxo começa no pedido geral — descartado: pedido direto (exige busca ou escolha do prestador) —
  conversa de 2026-12-01.
- O fluxo termina no contrato com o WhatsApp do prestador — descartados: avaliação, concluir e cancelar o
  contrato e extensão de prazo (cortes para caber no prazo) — conversa de 2026-12-01.
- As telas são implementadas direto no código, reaproveitando o visual das telas já consertadas —
  descartados: Stitch (retrabalho para adaptar ao projeto) e Claude Design (custo em tokens) — conversa de
  2026-12-01.
- A base visual vem antes das telas novas, extraída das três telas já consertadas — descartado: telas
  primeiro e base no fim (retrabalho, e o "depois" costuma não acontecer) — conversa de 2026-12-01.
- A base cobre só as telas do fluxo — descartado: o front inteiro (gasta o prazo em telas fora da demo) —
  conversa de 2026-12-01.
- Sem skill de front nesta entrega; um guia curto, que pode se inspirar em skills públicas — descartado:
  adaptar uma skill agora (meio dia de leitura antes de qualquer tela) — conversa de 2026-12-01.
- A lista de orçamentos mostra o nome do prestador, com a API passando a informá-lo — descartado: lista sem
  nome (a cliente escolheria sem saber de quem é cada orçamento) — conversa de 2026-12-01.
- O prestador acompanha os aceites numa tela "Meus contratos", com ativos e encerrados — descartados: seção
  "Aceitos" no hub e nada novo para o prestador — conversa de 2026-12-01.
- O card do pedido mostra descrição resumida, status, data, a quantidade de orçamentos recebidos e o botão de
  ação; a quantidade vem da API, na lista de pedidos — descartados: nome da categoria (mudança de API sem
  ganho para a demo); sem a quantidade (decisão de 2026-12-01, reaberta: a cliente não saberia que recebeu
  orçamentos sem abrir cada pedido); o front buscar os orçamentos de cada pedido (uma chamada por card) —
  conversa de 2026-12-01, quantidade na conversa de 2026-12-03.
- A lista de orçamentos de um pedido traz também os orçamentos `encerrado` (os que a cliente recebeu e foram
  fechados pelo aceite de outro ou pelo cancelamento do pedido); os `cancelado` pelo próprio prestador
  continuam fora — descartados: a API devolver todos os status e o front escolher (a regra de quem vê o quê
  iria para o front) e mudar o CA-18 para mostrar só o aceito, ou nada no cancelado (o card mostraria "2" e
  a tela, nenhum) — abertura da task 11, Q1, 2026-12-04.
- O card do pedido é clicável e leva à tela do pedido: a descrição completa, o status e a data no topo e os
  orçamentos abaixo — descartados: botões "Ver orçamentos" e "Ver contrato" no card (o card inteiro já é o
  caminho); só a lista de orçamentos (a descrição completa não apareceria em lugar nenhum, porque o card
  mostra o resumo); uma tela de detalhe separada (um clique e uma task a mais) — conversa de 2026-12-03.
- Todo card leva à tela do pedido, em qualquer status: no pedido com orçamento aceito, a tela mostra o aceito
  destacado e o link "Ver contrato"; no cancelado, os orçamentos recebidos só para leitura — descartados: o
  card do aceito levar direto ao contrato (o card faria coisas diferentes por status, e a descrição completa
  do pedido aceito ficaria sem lugar) e o card do cancelado não ser clicável (parece clicável e não faz
  nada) — conversa de 2026-12-03.
- Etiqueta de status do pedido: "Aberto" em azul, "Orçamento aceito" em verde (verde lembra conclusão) e
  "Cancelado" em vermelho; os mesmos tons valem para o pedido aberto no hub do prestador — descartados:
  "Concluída" para o pedido com orçamento aceito (o serviço nem começou; quem conclui é o contrato) e
  "Encerrado" (não diz se foi aceito) — conversa de 2026-12-03.
- Texto e ícone dos botões em azul escuro sobre o laranja; título da página, aba ativa, item ativo do menu e
  nome do logo em azul-índigo (#13136F), numa task própria de cores antes de "Meus
  pedidos" — descartados: mudar as cores dentro de "Meus pedidos" (a task passaria a mexer na base inteira) e
  depois da demo (o branco sobre o laranja fica com contraste ruim) — conversa de 2026-12-03.
- Um layout único para os dois perfis, com menu superior — descartados: manter os dois layouts e só mover
  "Mudar perfil"/"Sair" (mantém a inconsistência); menu lateral (ocupa espaço e precisa recolher no celular,
  com poucos itens no menu) — conversa de 2026-12-01.
- "Mudar perfil" e "Sair" ficam num menu suspenso aberto pelo avatar (círculo com a inicial do nome) —
  descartado: itens soltos na barra do menu — conversa de 2026-12-01.
- Depois do aceite, a cliente vai direto ao contrato, e os contratos também ficam em "Meus contratos" —
  descartado: só a lista, sem ir direto — conversa de 2026-12-01.
- A lista de contratos mostra um resumo (descrição do pedido, nome da outra parte e valor), com a API
  passando a informá-lo — descartado: o front buscar o pedido de cada contrato (uma chamada a mais por
  card) — conversa de 2026-12-01.
- Os dados de demo incluem contratos concluído, cancelado e em andamento, para as duas abas de "Meus
  contratos" terem conteúdo e as telas serem vistas com contratos em vários status — descartados: só o
  concluído (decisão de 2026-12-01, ampliada: a aba "Ativos" só teria conteúdo depois do aceite feito na
  demo, e o Juno quer ver as telas com vários status); trazer o "Concluir" de volta (abre escopo); deixar a
  aba vazia — conversa de 2026-12-01, ampliada na abertura da task 09, 2026-12-04.
- O menu mostra só o fluxo; "Novo pedido" fica fora do menu, como atalho na tela "Meus pedidos"; Finanças e
  Mensagens são removidas; Perfil e Meus serviços saem do menu — descartados: manter as telas inventadas sem
  link, e manter todas no menu — conversa de 2026-12-01.
- O pedido geral escolhe a subcategoria num campo só, pesquisável, com as categorias como títulos de grupo; a
  pesquisa encontra o nome da subcategoria e o da categoria, sem diferenciar maiúscula nem acento; o campo
  fechado mostra "Categoria › Subcategoria" — descartados: dois campos (categoria e depois subcategoria) só
  com visual melhor (um passo a mais e nenhuma busca entre muitos itens); pesquisa só pela subcategoria (quem
  pensa na área não acha nada); mostrar só a subcategoria ("Outros" se repete em várias categorias) —
  conversa de 2026-12-02.
- A lista aberta do campo de seleção tem o visual do sistema em todo o fluxo, inclusive na unidade do prazo e
  no celular — descartados: a lista do navegador (o CSS não alcança e destoa da base); lista do navegador só
  no celular (dois caminhos para testar) — conversa de 2026-12-02.
- Login e cadastro entram só com a limpeza do que foi inventado, uma task para cada tela — descartado: deixar
  como estão (o login é a primeira tela da apresentação) — conversa de 2026-12-01.
- "Meus contratos" separa ativos e encerrados em abas com ícone, rótulo e traço sob a aba ativa — descartado:
  duas seções na mesma página — conversa de 2026-12-01.
- "Meus pedidos" usa as mesmas abas: "Em aberto" (pedidos recebendo orçamentos) e "Encerrados" (com orçamento
  aceito ou cancelados) — descartado: lista única (os antigos se misturam aos que pedem ação) — conversa de
  2026-12-01; o nome "Em aberto" vem do desenho do Juno — descartado: "Abertos" (nome antigo da spec) —
  abertura da task 10, 2026-12-04.
- O WhatsApp do prestador aparece como link que abre a conversa, com mensagem padrão curta e direta —
  descartado: só o número em texto — conversa de 2026-12-01.

- Cada orçamento da tela do pedido mostra o próprio estado: "Disponível" (pendente), "Aceito" (no topo, com
  destaque verde) e "Encerrado" (cinza, card esmaecido), inclusive no pedido cancelado — descartado: só o
  aceito com etiqueta e os outros normais (decisão da abertura da task 11, Q6, revista: a cliente não
  entenderia por que os outros não podem mais ser aceitos) — desenho do Juno, rodada de 2026-12-05, Q1.
- O card do orçamento mostra o começo da descrição numa linha; o card abre uma janela com o orçamento inteiro
  (nome, estado, prazo, valor, descrição completa e "Enviado em" com a data) — descartados: a descrição
  inteira no card (com o limite maior estacionado, a lista ficaria longa demais); a janela sem a data — desenho
  do Juno, rodada de 2026-12-05, Q2 e Q3.
- A tela do pedido mostra a categoria do pedido ("Categoria › Subcategoria", como o campo do pedido geral),
  e o card da lista de pedidos continua sem ela — descartado: sem a categoria também nesta tela (a cliente
  não veria em lugar nenhum a área que escolheu) — desenho do Juno, rodada de 2026-12-05, Q5.
- O topo da tela do pedido tem o sobretítulo "MEU PEDIDO", sem o id do pedido — descartado: o id (um código
  sem sentido para a cliente, já tirado do card na task 10) — rodada de 2026-12-05, Q4.

- A cliente cancela o pedido aberto pela tela do pedido, até o aceite, mesmo com orçamentos recebidos (que
  passam a encerrados), como no RF16 — descartados: deixar o cancelamento fora da demo (decisão de
  2026-12-01, revista: sem ele a cliente não tem como desistir do pedido); só sem orçamentos (contradiz o
  RF16 e deixa sem saída a cliente que não quer nenhum dos orçamentos recebidos) — conversa de 2026-12-05.
  O cancelamento "em atraso" do RF16 é do contrato (RF17, UC18), fora desta spec — conversa de 2026-12-05.
- O "Cancelar pedido" fica no cabeçalho da tela do pedido, só no pedido aberto, e pede confirmação: "Cancelar
  este pedido?", com "Manter pedido" e "Cancelar pedido"; quando há orçamentos recebidos, a confirmação diz
  quantos e que serão encerrados — descartados: o botão no card do pedido ou também em "Meus pedidos"
  (perto demais dos botões de aceite, ou uma segunda tela); cancelar sem confirmação (não dá para desfazer);
  a mesma confirmação com ou sem orçamentos (não pesa que há prestadores esperando) — rodada de 2026-12-05,
  Q3, Q4 e Q1 da rodada seguinte.
- Depois de cancelar, a tela mostra o pedido cancelado, com os orçamentos encerrados — descartado: voltar para
  "Meus pedidos" — rodada de 2026-12-05, Q5.
- Cancelamento recusado (o pedido deixou de estar aberto, ex.: aceito em outra aba): a tela mostra "Este
  pedido não pode mais ser cancelado: ele já tem um orçamento aceito ou já foi cancelado." e o estado real do
  pedido — descartados: a mensagem da API como veio (texto técnico de transição de status) e mudar a
  mensagem na API (uma task de API a mais antes da demo) — rodada de 2026-12-05.

- O WhatsApp é opcional no cadastro e guardado na conta quando informado; ele é exigido só para fazer um
  pedido ou enviar um orçamento (decisão abaixo), o que basta para o contrato sempre mostrar o número (UC01,
  passo 7). A tela de cadastro mantém o campo, marcado como opcional. Motivo: o cadastro fica rápido, e a
  pessoa informa o número só quando precisa dele — descartados: obrigatório no cadastro (decisão de
  2026-12-05, revista no mesmo dia na task 23: obriga a preencher tudo de uma vez); cadastro sem mudança, com
  a API descartando o número (joga fora o que a pessoa já digitou); tirar o campo da tela (quem já quer
  informar o número veria a janela depois); a tela continuar exigindo (o cadastro não ficaria mais rápido);
  deixar para depois da demo (quem testar criando contas pela tela chegaria a um contrato sem WhatsApp) —
  conversa de 2026-12-05, na execução da task 23.
- Sem WhatsApp, a cliente não faz pedido e o prestador não envia orçamento: a tela confere antes de enviar e
  abre uma janela "Falta o seu WhatsApp" ("No ContrataAí, cliente e prestador se falam pelo WhatsApp. Informe
  o seu número para continuar."), com "Cancelar" e "Salvar e enviar"; salvo o número, o envio segue sozinho. A
  API também recusa, com "Cadastre um número de WhatsApp antes de fazer um pedido." e "Cadastre um número de
  WhatsApp antes de enviar um orçamento." — descartados: nenhuma guarda (o banco de hoje só tem contas com
  número); só a API recusando (sem tela de perfil, a pessoa ficaria travada); abrir a janela no erro da API
  (depende do texto do erro); voltar ao formulário depois de salvar (parece que nada aconteceu) — rodada de
  2026-12-05.
- Com o WhatsApp sempre presente, o detalhe do contrato não tem o caso "prestador sem WhatsApp" (sai o CA-10)
  — descartado: manter o aviso para contas sem número (a guarda acima impede que elas cheguem a um contrato)
  — conversa de 2026-12-05.
- Os dados de demo ganham uma conta sem WhatsApp, para ver a janela que pede o número — conversa de
  2026-12-05. Com o cadastro opcional, toda conta nova sem número também cai nessa janela.

### Em aberto

nada

## 4. Critérios de aceite

### CA-01: pedidos da cliente

- **Dado** uma cliente com pedidos abertos, com orçamento aceito e cancelados
- **Quando** ela abre "Meus pedidos"
- **Então** a aba "Em aberto" lista os pedidos que recebem orçamentos
- **E** a aba "Encerrados" lista os pedidos com orçamento aceito e os cancelados
- **E** cada pedido mostra a descrição resumida, o status, a data e a quantidade de orçamentos recebidos
- **E** clicar no pedido leva à tela daquele pedido

### CA-02: aba sem pedidos

- **Dado** uma cliente sem pedidos em uma das abas
- **Quando** ela abre essa aba
- **Então** vê a mensagem de lista vazia daquela aba
- **E** o atalho para fazer um novo pedido continua visível

### CA-03: orçamentos do pedido

- **Dado** um pedido aberto com orçamentos pendentes
- **Quando** a cliente abre o pedido
- **Então** vê o pedido com a descrição completa, a categoria, o status e a data
- **E** vê cada orçamento com o nome do prestador, o valor, o prazo e a etiqueta "Disponível"
- **E** ao abrir um orçamento, vê a descrição completa e a data de envio

### CA-04: pedido sem orçamentos

- **Dado** um pedido aberto sem nenhum orçamento
- **Quando** a cliente abre o pedido
- **Então** vê a mensagem de que ainda não chegou nenhum orçamento

### CA-05: aceite exige ciência do aviso de pagamento

- **Dado** um orçamento pendente de um pedido da cliente
- **Quando** ela escolhe aceitar esse orçamento
- **Então** vê o aviso de que o pagamento é combinado só entre ela e o prestador, sem intermédio da plataforma
- **E** só consegue confirmar o aceite depois de marcar a ciência do aviso

### CA-06: aceite leva ao contrato

- **Dado** o aviso de pagamento com a ciência marcada
- **Quando** a cliente confirma o aceite
- **Então** ela é levada ao detalhe do contrato criado
- **E** vê o WhatsApp do prestador como link que abre a conversa com uma mensagem padrão curta

### CA-07: aceite recusado pela API

- **Dado** um orçamento que deixou de estar pendente
- **Quando** a cliente confirma o aceite
- **Então** continua na tela do pedido e vê a mensagem de erro devolvida pela API

### CA-08: pedido aceito leva ao contrato

- **Dado** um pedido da cliente com um orçamento aceito
- **Quando** ela abre esse pedido
- **Então** a tela do pedido mostra o link "Ver contrato", que leva ao detalhe do contrato gerado

### CA-09: prestador vê o contrato

- **Dado** um contrato de um orçamento do prestador
- **Quando** o prestador abre o detalhe desse contrato
- **Então** vê o resumo do contrato e o aviso de que a cliente vai entrar em contato pelo WhatsApp

### CA-11: "Meus contratos" separa ativos e encerrados

- **Dado** um usuário, cliente ou prestador, com contratos ativos e encerrados
- **Quando** ele abre "Meus contratos"
- **Então** a aba "Ativos" lista os contratos aguardando início, em andamento ou aguardando confirmação
- **E** a aba "Encerrados" lista os concluídos e os cancelados
- **E** cada contrato mostra a descrição do pedido, o nome da outra parte e o valor

### CA-12: aba sem contratos

- **Dado** um usuário sem contratos em uma das abas
- **Quando** ele abre essa aba
- **Então** vê a mensagem de lista vazia daquela aba

### CA-13: menu único

- **Dado** um usuário logado, em qualquer um dos perfis
- **Quando** ele navega pelas telas do fluxo
- **Então** o menu é o mesmo layout superior, com os itens do perfil atual e o avatar com a inicial do nome
- **E** ao clicar no avatar, abre um menu suspenso com "Mudar perfil" e "Sair"
- **E** Finanças, Mensagens, Perfil e Meus serviços não aparecem no menu

### CA-14: dados de demo com contratos em vários status

- **Dado** o ambiente de desenvolvimento
- **Quando** os dados de demo são recriados
- **Então** a cliente e o prestador de demo têm também um contrato concluído e um cancelado, visíveis na aba
  "Encerrados", e um em andamento, visível na aba "Ativos"

### CA-15: não-regressão das telas já consertadas

- **Dado** as telas de pedido geral, hub do prestador e fazer orçamento migradas para a base visual
- **Quando** cliente e prestador usam essas telas
- **Então** elas se comportam como antes da migração: o pedido geral é enviado, o hub lista os pedidos e
  marca os já orçados, e o orçamento é enviado

### CA-16: pedido cancelado

- **Dado** um pedido cancelado pela cliente
- **Quando** ela abre a aba "Encerrados" de "Meus pedidos"
- **Então** o pedido aparece com o status de cancelado e a quantidade de orçamentos que recebeu

### CA-17: categoria pesquisável no pedido geral

- **Dado** a cliente na tela de pedido geral, com as categorias carregadas
- **Quando** ela abre o campo de categoria e digita parte do nome de uma subcategoria ou de uma categoria,
  com ou sem acento
- **Então** a lista mostra só os grupos e as subcategorias que combinam, com o nome da categoria como título
  não escolhível
- **E** ao escolher uma subcategoria, o campo fechado mostra "Categoria › Subcategoria" e o pedido é enviado
  com essa subcategoria
- **E** sem nada que combine, a lista avisa "Nenhuma categoria encontrada"

### CA-18: pedido encerrado sem aceite

- **Dado** um pedido com orçamento aceito ou cancelado, com orçamentos recebidos
- **Quando** a cliente abre esse pedido
- **Então** vê os orçamentos recebidos, com o aceito destacado quando houver e os outros marcados como
  encerrados
- **E** nenhum orçamento oferece a opção de aceitar

### CA-19: cliente cancela o pedido aberto

- **Dado** um pedido aberto da cliente, com ou sem orçamentos recebidos
- **Quando** ela escolhe "Cancelar pedido" e confirma
- **Então** a tela do pedido mostra o pedido com o status de cancelado
- **E** os orçamentos recebidos aparecem encerrados, sem a opção de aceitar
- **E** a opção de cancelar não aparece mais

### CA-20: cancelamento pede confirmação

- **Dado** um pedido aberto da cliente
- **Quando** ela escolhe "Cancelar pedido"
- **Então** vê a confirmação "Cancelar este pedido?", que avisa que não dá para desfazer
- **E** com orçamentos recebidos, a confirmação diz quantos são e que serão encerrados
- **E** se ela escolhe "Manter pedido", o pedido continua aberto, com os orçamentos disponíveis

### CA-21: cancelamento recusado

- **Dado** um pedido que deixou de estar aberto depois que a cliente abriu a tela
- **Quando** ela confirma o cancelamento
- **Então** continua na tela do pedido e vê "Este pedido não pode mais ser cancelado: ele já tem um orçamento
  aceito ou já foi cancelado."
- **E** a tela mostra o estado atual do pedido

### CA-22: cadastro guarda o WhatsApp, sem exigir

- **Dado** uma pessoa na tela de cadastro, com o campo "WhatsApp (opcional)"
- **Quando** ela conclui o cadastro com o WhatsApp preenchido
- **Então** o número fica guardado na conta e é o contato que o contrato mostra
- **E** sem o WhatsApp, o cadastro também é concluído, e o número é pedido no primeiro pedido ou orçamento
  (CA-23)

### CA-23: pedido e orçamento pedem o WhatsApp que falta

- **Dado** uma conta sem WhatsApp
- **Quando** ela tenta fazer um pedido geral ou enviar um orçamento
- **Então** vê a janela "Falta o seu WhatsApp", com o campo do número
- **E** ao salvar um número válido, o pedido ou o orçamento é enviado sem outro clique
- **E** ao escolher "Cancelar", nada é enviado e o formulário continua preenchido

### CA-24: API recusa pedido e orçamento sem WhatsApp

- **Dado** uma conta sem WhatsApp
- **Quando** ela cria um pedido ou um orçamento direto pela API
- **Então** recebe a recusa "Cadastre um número de WhatsApp antes de fazer um pedido." ou "Cadastre um número
  de WhatsApp antes de enviar um orçamento."
