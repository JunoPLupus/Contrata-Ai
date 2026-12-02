# Spec: Fluxo principal da demo

- **Status:** `em andamento`
- **Criado em:** 2026-12-01
- **Atualizado em:** 2026-12-01 — limpeza do que foi inventado no login e no cadastro
- **Aprovada em:** 2026-12-01, pelo Juno
- **Encerrada em:** em aberto
- **Requisitos relacionados:** RF13, RF15; UC09, UC12, UC13, UC15 e UC18 de `docs/requisitos-e-casos-de-uso.md`
- **Substitui / substituída por:** não se aplica

## Referências de produto

- `docs/requisitos-e-casos-de-uso.md` — RF13 e UC13 (aviso de pagamento com confirmação de ciência), UC12
  (aceitar orçamento), RF15 e UC15 (WhatsApp do prestador liberado no aceite).
- Conversa de 2026-12-01: prazo estendido pelo professor até 2026-12-10 à noite; escopo cortado ao fluxo
  principal; as telas são implementadas direto no código, sem ferramenta de design.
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

Um fluxo de ponta a ponta, com dados reais e visual consistente, para a apresentação de 2026-12-10: a cliente
faz um pedido geral, prestadores orçam, a cliente aceita um orçamento confirmando o aviso de pagamento, o
contrato mostra o WhatsApp do prestador, e os dois lados acompanham os contratos.

Ao final, isto é verdade:

1. Os dois perfis usam o mesmo layout, com menu superior, ícones de uma biblioteca única e componentes
   visuais compartilhados.
2. A cliente vê os pedidos dela e, em cada um, os orçamentos recebidos com o nome do prestador.
3. A cliente aceita um orçamento só depois de confirmar ciência do aviso de pagamento, e chega ao contrato
   com o WhatsApp do prestador em um link que abre a conversa.
4. Cliente e prestador veem os próprios contratos, separados em ativos e encerrados.

| Comportamento | Hoje | Depois |
|---|---|---|
| Layout dos perfis | cliente com menu superior, prestador com menu lateral | um layout só, menu superior |
| "Mudar perfil" e "Sair" | soltos no fim da página da cliente | menu suspenso do avatar, nos dois perfis |
| Ícones | emojis e caracteres soltos | biblioteca de ícones única |
| Home da cliente ("Meus pedidos") | dados de exemplo e blocos inventados (dica, conversas, histórico) | os pedidos reais da cliente |
| Orçamentos do pedido | botão "Ver orçamentos" não faz nada | lista com nome do prestador, valor, prazo e descrição, e o aceite |
| Contrato | não existe tela | detalhe do contrato e "Meus contratos" nos dois perfis |
| Finanças e Mensagens (prestador) | telas inventadas no menu | removidas |
| Perfil e Meus serviços (prestador) | no menu, com defeitos | fora do menu até serem consertadas |

## 2. Escopo

### Entra

- Base visual: cores e medidas padronizadas, componentes compartilhados (botão, campo, card, abas, estado
  vazio), biblioteca de ícones única, layout único com menu superior, migração das três telas já consertadas
  (pedido geral, hub do prestador, fazer orçamento) e remoção dos estilos que ficarem sem uso nelas; um guia
  curto de front registrando esse padrão.
- Menu da cliente: "Meus pedidos" e "Meus contratos". Menu do prestador: "Pedidos" e "Meus contratos". Nos
  dois, "Mudar perfil" e "Sair" ficam num menu suspenso que abre ao clicar no avatar (círculo com a inicial
  do nome).
- "Meus pedidos" da cliente com os pedidos reais, nas abas "Abertos" e "Encerrados": descrição resumida,
  status, data e o botão "Ver orçamentos" (pedido aberto) ou "Ver contrato" (pedido com orçamento aceito); o
  atalho para um novo pedido continua na tela, fora do menu.
- Orçamentos de um pedido: nome do prestador, valor, prazo e descrição de cada um; aceite com o aviso de
  pagamento e confirmação de ciência; depois do aceite, a cliente vai direto ao contrato.
- Detalhe do contrato: para a cliente, o WhatsApp do prestador como link que abre a conversa, com uma mensagem
  padrão curta; para o prestador, o aviso de que a cliente vai entrar em contato pelo WhatsApp.
- "Meus contratos" nos dois perfis, com as abas "Ativos" e "Encerrados".
- A API passa a informar o nome do prestador na lista de orçamentos de um pedido e um resumo em cada contrato
  da lista de contratos (descrição do pedido, nome da outra parte e valor do orçamento).
- Os dados de demo passam a incluir também um contrato concluído.
- Remoção das telas Finanças e Mensagens.
- Limpeza do que foi inventado no login e no cadastro: botões de entrar com Google e Apple, o número de
  prestadores ativos, e os textos e exemplos que citam outra marca ou e-mail corporativo.

### Fica fora

- Busca de prestadores e pedido direto.
- Avaliação.
- Concluir, cancelar, atualizar status e pedir extensão de prazo do contrato.
- Contagem de orçamentos e nome da categoria no card do pedido.
- Consertar as telas Perfil e Meus serviços do prestador.
- Defeitos de comportamento do cadastro (WhatsApp descartado; cadastro sempre como cliente e prestador): a
  limpeza do cadastro só remove o que foi inventado.
- Redesenho visual (o desenho no Figma fica para o próximo semestre).
- Skill de front (só o guia curto entra).
- Liberar o WhatsApp da cliente para o prestador.

## 3. Decisões de produto

### Fechadas

- O fluxo começa no pedido geral — descartado: pedido direto (exige busca ou escolha do prestador) —
  conversa de 2026-12-01.
- O fluxo termina no contrato com o WhatsApp do prestador — descartados: avaliação, concluir, cancelar e
  extensão de prazo (cortes para caber no prazo) — conversa de 2026-12-01.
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
- O card do pedido mostra descrição resumida, status, data e o botão de ação — descartado: contagem de
  orçamentos e nome da categoria (várias chamadas por card ou mudança de API) — conversa de 2026-12-01.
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
- Os dados de demo incluem um contrato concluído, para a aba "Encerrados" ter conteúdo — descartados: trazer
  o "Concluir" de volta (abre escopo) e deixar a aba vazia — conversa de 2026-12-01.
- O menu mostra só o fluxo; "Novo pedido" fica fora do menu, como atalho na tela "Meus pedidos"; Finanças e
  Mensagens são removidas; Perfil e Meus serviços saem do menu — descartados: manter as telas inventadas sem
  link, e manter todas no menu — conversa de 2026-12-01.
- Login e cadastro entram só com a limpeza do que foi inventado, uma task para cada tela — descartado: deixar
  como estão (o login é a primeira tela da apresentação) — conversa de 2026-12-01.
- "Meus contratos" separa ativos e encerrados em abas com ícone, rótulo e traço sob a aba ativa — descartado:
  duas seções na mesma página — conversa de 2026-12-01.
- "Meus pedidos" usa as mesmas abas: "Abertos" (pedidos recebendo orçamentos) e "Encerrados" (com orçamento
  aceito ou cancelados) — descartado: lista única (os antigos se misturam aos que pedem ação) — conversa de
  2026-12-01.
- O WhatsApp do prestador aparece como link que abre a conversa, com mensagem padrão curta e direta —
  descartado: só o número em texto — conversa de 2026-12-01.

### Em aberto

nada

## 4. Critérios de aceite

### CA-01: pedidos da cliente

- **Dado** uma cliente com pedidos abertos, com orçamento aceito e cancelados
- **Quando** ela abre "Meus pedidos"
- **Então** a aba "Abertos" lista os pedidos que recebem orçamentos, cada um com o botão "Ver orçamentos"
- **E** a aba "Encerrados" lista os pedidos com orçamento aceito e os cancelados
- **E** cada pedido mostra a descrição resumida, o status e a data

### CA-02: aba sem pedidos

- **Dado** uma cliente sem pedidos em uma das abas
- **Quando** ela abre essa aba
- **Então** vê a mensagem de lista vazia daquela aba
- **E** o atalho para fazer um novo pedido continua visível

### CA-03: orçamentos do pedido

- **Dado** um pedido aberto com orçamentos pendentes
- **Quando** a cliente abre "Ver orçamentos"
- **Então** vê cada orçamento com o nome do prestador, o valor, o prazo e a descrição

### CA-04: pedido sem orçamentos

- **Dado** um pedido aberto sem nenhum orçamento
- **Quando** a cliente abre "Ver orçamentos"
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
- **Então** continua na lista de orçamentos e vê a mensagem de erro devolvida pela API

### CA-08: pedido aceito leva ao contrato

- **Dado** um pedido da cliente com um orçamento aceito
- **Quando** ela abre a aba "Encerrados" de "Meus pedidos"
- **Então** esse pedido mostra o botão "Ver contrato", que leva ao detalhe do contrato

### CA-09: prestador vê o contrato

- **Dado** um contrato de um orçamento do prestador
- **Quando** o prestador abre o detalhe desse contrato
- **Então** vê o resumo do contrato e o aviso de que a cliente vai entrar em contato pelo WhatsApp

### CA-10: prestador sem WhatsApp

- **Dado** um contrato cujo prestador não tem WhatsApp cadastrado
- **Quando** a cliente abre o detalhe do contrato
- **Então** vê a informação de que o prestador não tem WhatsApp cadastrado, sem link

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

### CA-14: dados de demo com contrato encerrado

- **Dado** o ambiente de desenvolvimento
- **Quando** os dados de demo são recriados
- **Então** a cliente e o prestador de demo têm também um contrato concluído, visível na aba "Encerrados"

### CA-15: não-regressão das telas já consertadas

- **Dado** as telas de pedido geral, hub do prestador e fazer orçamento migradas para a base visual
- **Quando** cliente e prestador usam essas telas
- **Então** elas se comportam como antes da migração: o pedido geral é enviado, o hub lista os pedidos e
  marca os já orçados, e o orçamento é enviado

### CA-16: pedido cancelado

- **Dado** um pedido cancelado pela cliente
- **Quando** ela abre a aba "Encerrados" de "Meus pedidos"
- **Então** o pedido aparece com o status de cancelado e sem botão de ação
