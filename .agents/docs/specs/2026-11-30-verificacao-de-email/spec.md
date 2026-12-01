# Spec: Verificação de email por código

- **Status:** `aprovada`
- **Criado em:** 2026-11-30
- **Atualizado em:** 2026-11-30 — aprovada pelo Juno
- **Aprovada em:** 2026-11-30, pelo Juno
- **Encerrada em:** em aberto
- **Requisitos relacionados:** UC01 (cadastro) de `docs/requisitos-e-casos-de-uso.md`; nenhum RF trata de verificação hoje
- **Substitui / substituída por:** não se aplica

## Referências de produto

- `docs/requisitos-e-casos-de-uso.md` — UC01: o cadastro pede um email válido, mas não confirma que ele é de quem se cadastra.
- Objetivo do ciclo nas notas do Juno: "validação de identidade por posse" faz parte da consolidação do backend.
- Decisão 9a das notas do Juno (2026-10-12): verificar o email é um eixo separado do estado da conta (`ativo`), guardado em campo próprio, não um valor do mesmo enum.
- Rodadas de decisão desta spec, conversa de 2026-11-30 (Q1 a Q13).

## 1. Problema e objetivo

### Problema

Qualquer pessoa cria conta com um email que não é dela: a plataforma não confirma a posse do email. Como a solicitação, o serviço e o orçamento levam ao contato entre cliente e prestador, uma conta falsa chega até esse contato.

### Objetivo

Quem se cadastra prova que é dono do email digitando um código enviado para ele. Sem essa prova, a conta entra e navega, mas não cria solicitação, serviço nem orçamento.

Ao final, isto é verdade:

1. Todo cadastro novo nasce com o email não verificado e recebe um código por email.
2. O código certo, dentro do prazo e das tentativas, verifica o email.
3. A conta com email não verificado não cria solicitação, não cadastra serviço e não envia orçamento.
4. O front sabe, pelos dados do usuário logado, se o email está verificado.

| Comportamento | Hoje | Depois |
|---|---|---|
| Email no cadastro | aceito sem confirmação | aceito e marcado como não verificado até o código ser confirmado |
| Criar solicitação, cadastrar serviço, enviar orçamento | qualquer conta logada | só conta com email verificado |
| Dados do usuário logado | sem informação de verificação | trazem `emailVerificado` (verdadeiro ou falso) |
| Login e navegação | qualquer conta ativa | igual (o email não verificado não bloqueia) |

## 2. Escopo

### Entra

- Envio automático de um código de 6 dígitos ao email no cadastro, nas duas formas de cadastro (só cliente; cliente e prestador).
- Confirmação do código pela pessoa logada: vale 15 minutos e aceita 5 tentativas erradas; na 5ª, o código é invalidado.
- Reenvio do código pela pessoa logada, com intervalo mínimo de 60 segundos; o código novo invalida o anterior.
- Indicador `emailVerificado` nos dados do usuário logado.
- Bloqueio de criar solicitação, cadastrar serviço e enviar orçamento para quem não verificou.
- Cadastro que conclui mesmo quando o envio do email falha.

### Fica fora

- Verificação de telefone e de WhatsApp (custo de SMS e da API do WhatsApp Business): spec futura, reaproveitando o mecanismo de código.
- Verificação por link no email (depende do domínio de produção do front, ainda indefinido).
- Troca de email (não existe hoje; quando existir, exige verificar de novo): spec futura.
- Notificações por email.
- Bloquear o login de quem não verificou.
- Implementação antes da apresentação de 2026-12-02: a demo segue sem verificação.

## 3. Decisões de produto

### Fechadas

- Só o email nesta spec — descartadas: email e telefone (SMS pago e verificação de empresa na Meta) e só telefone — conversa de 2026-11-30 (Q1).
- A prova é um código numérico de 6 dígitos digitado no app — descartada: link com token (depende do domínio de produção do front) — conversa de 2026-11-30 (Q2).
- Sem verificar, a conta loga e navega, mas não cria solicitação, serviço nem orçamento — descartadas: impedir o login (prende fora quem não recebeu o email) e só exibir um selo (não garante nada) — conversa de 2026-11-30 (Q3).
- Nesta semana sai só a spec; a implementação vem depois da apresentação de 2026-12-02 — descartada: implementar antes (bloqueio novo no cadastro na véspera da demo) — conversa de 2026-11-30 (Q4).
- O código vale 15 minutos — descartada: 24 horas (código vazado vale por muito tempo) — conversa de 2026-11-30 (Q5).
- 5 tentativas erradas por código; na 5ª, o código é invalidado — descartada: sem limite (adivinhável por força bruta) — conversa de 2026-11-30 (Q6).
- Reenvio com intervalo mínimo de 60 segundos; o código novo invalida o anterior — descartada: reenvio livre (enche a caixa da pessoa e gasta a cota diária do provedor) — conversa de 2026-11-30 (Q7).
- O primeiro código é enviado automaticamente no cadastro — descartada: só quando a pessoa pede (muitos nunca pediriam) — conversa de 2026-11-30 (Q8).
- Troca de email fica fora — descartada: incluir a rota de troca (spec cresce; a troca não existe hoje) — conversa de 2026-11-30 (Q9).
- O front sabe pelo campo `emailVerificado` nos dados do usuário logado — descartadas: no token (fica desatualizado até o próximo login) e só pelo erro da ação bloqueada — conversa de 2026-11-30 (Q10).
- Mensagens: "Código inválido. Restam N tentativas.", "Este código expirou. Peça um novo código.", "Código bloqueado depois de 5 tentativas. Peça um novo código.", "Aguarde N segundos para pedir um novo código." e "Seu email já foi verificado." — conversa de 2026-11-30 (Q11).
- A mensagem da ação bloqueada varia pela ação: "Verifique seu email para criar solicitações.", "Verifique seu email para cadastrar serviços." e "Verifique seu email para enviar orçamentos." — descartadas: uma frase genérica e uma frase pelos papéis do cadastro (caso misto de quem é cliente e prestador) — conversa de 2026-11-30 (Q11 e Q13).
- Com 1 tentativa restante, a mensagem é "Resta 1 tentativa."; nos outros casos, "Restam N tentativas." — descartada: frase única ("Restam 1 tentativas.") — conversa de 2026-11-30 (Q14).
- Confirmar o código e pedir o reenvio exigem estar logado: a conta é a do login — descartada: sem login, informando o email (qualquer um dispararia reenvios para um email alheio e tentaria códigos de outras contas) — conversa de 2026-11-30 (Q15).
- Se o envio do email falhar, o cadastro conclui com a conta não verificada, e a pessoa usa o reenvio — descartada: falhar o cadastro (o provedor fora do ar trancaria a entrada na plataforma) — conversa de 2026-11-30 (Q12).

### Em aberto

nada

## 4. Critérios de aceite

### CA-01: Cadastro envia o código e a conta nasce não verificada

- **Dado** um email ainda não cadastrado
- **Quando** a pessoa se cadastra (só como cliente, ou como cliente e prestador)
- **Então** a conta é criada com o email não verificado
- **E** um código de 6 dígitos, válido por 15 minutos, é enviado para esse email

### CA-02: Código certo verifica o email

- **Dado** uma pessoa logada com a conta não verificada e um código válido, dentro do prazo e das tentativas
- **Quando** ela envia esse código
- **Então** o email fica verificado
- **E** o código deixa de valer

### CA-03: Código errado informa as tentativas restantes

- **Dado** uma conta não verificada com um código válido e nenhuma tentativa errada
- **Quando** a pessoa envia um código diferente
- **Então** a verificação é recusada com a mensagem "Código inválido. Restam 4 tentativas."
- **E** o email continua não verificado

### CA-15: Última tentativa restante no singular

- **Dado** uma conta não verificada com 3 tentativas erradas no código atual
- **Quando** a pessoa envia um código errado pela 4ª vez
- **Então** a verificação é recusada com a mensagem "Código inválido. Resta 1 tentativa."

### CA-04: Quinta tentativa errada bloqueia o código

- **Dado** uma conta não verificada com 4 tentativas erradas no código atual
- **Quando** a pessoa envia um código errado pela 5ª vez
- **Então** a verificação é recusada com a mensagem "Código bloqueado depois de 5 tentativas. Peça um novo código."
- **E** depois disso nem o código certo verifica o email, até a pessoa pedir um novo

### CA-05: Código expirado é recusado

- **Dado** uma conta não verificada cujo código foi gerado há mais de 15 minutos
- **Quando** a pessoa envia esse código
- **Então** a verificação é recusada com a mensagem "Este código expirou. Peça um novo código."

### CA-06: Reenvio gera um código novo e invalida o anterior

- **Dado** uma conta não verificada cujo último código foi gerado há mais de 60 segundos
- **Quando** a pessoa pede um novo código
- **Então** um código novo, válido por 15 minutos e com 5 tentativas, é enviado
- **E** o código anterior deixa de verificar o email

### CA-07: Reenvio antes de 60 segundos é recusado

- **Dado** uma conta não verificada cujo último código foi gerado há 20 segundos
- **Quando** a pessoa pede um novo código
- **Então** o pedido é recusado com a mensagem "Aguarde 40 segundos para pedir um novo código."
- **E** nenhum email é enviado

### CA-08: Email já verificado não verifica nem reenvia de novo

- **Dado** uma conta com o email já verificado
- **Quando** a pessoa pede um novo código ou envia um código
- **Então** o pedido é recusado com a mensagem "Seu email já foi verificado."
- **E** nenhum email é enviado

### CA-09: Conta não verificada não cria solicitação

- **Dado** um cliente logado com o email não verificado
- **Quando** ele tenta criar uma solicitação
- **Então** a criação é recusada com a mensagem "Verifique seu email para criar solicitações."
- **E** nenhuma solicitação é criada

### CA-10: Conta não verificada não cadastra serviço

- **Dado** um prestador logado com o email não verificado
- **Quando** ele tenta cadastrar um serviço
- **Então** o cadastro é recusado com a mensagem "Verifique seu email para cadastrar serviços."
- **E** nenhum serviço é cadastrado

### CA-11: Conta não verificada não envia orçamento

- **Dado** um prestador logado com o email não verificado e uma solicitação aberta da categoria dos serviços dele
- **Quando** ele tenta enviar um orçamento
- **Então** o envio é recusado com a mensagem "Verifique seu email para enviar orçamentos."
- **E** nenhum orçamento é criado

### CA-12: Falha no envio não impede o cadastro

- **Dado** o serviço de envio de email indisponível
- **Quando** a pessoa se cadastra
- **Então** a conta é criada com o email não verificado
- **E** a pessoa consegue pedir um novo código depois, pelo reenvio

### CA-13: Dados do usuário logado trazem a verificação

- **Dado** um usuário logado
- **Quando** ele consulta os próprios dados
- **Então** a resposta traz `emailVerificado` falso antes da verificação e verdadeiro depois

### CA-14: Conta não verificada continua logando e navegando (não-regressão)

- **Dado** uma conta ativa com o email não verificado
- **Quando** a pessoa faz login e consulta categorias, prestadores e as próprias solicitações
- **Então** o login e as consultas funcionam como antes da verificação existir

### CA-16: Confirmar e reenviar exigem login

- **Dado** uma pessoa sem login
- **Quando** ela tenta confirmar um código ou pedir um novo
- **Então** o pedido é recusado como as demais rotas que exigem login, sem enviar email nem consumir tentativa
