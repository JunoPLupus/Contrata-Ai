# Design: Verificação de email por código

- **Spec:** [spec.md](spec.md)
- **Criado em:** 2026-12-01
- **Atualizado em:** 2026-12-01 — criação

## Referências técnicas

- **ADRs aplicáveis:** `api/docs/adr/005-errors-de-dominio-sem-status-http.adoc` (erros de domínio), `api/docs/adr/007-verificacao-existencia-id-usuario-responsabilidade-controller.adoc` (controller orquestra checagens antes do use-case), `api/docs/adr/010-duplicidade-index-banco.adoc` (índice único com nome explícito), `api/docs/adr/011-padronizacao-rotas-http.adoc` (§4 "meus dados" sem id, §5 camelCase).
- **Guias do projeto:** `.agents/docs/guides/testing.md` (comandos, mutação manual), `.agents/docs/guides/commits.md`.
- **Contratos existentes:** `api/docs/Rotas.md` (Usuários, Clientes); Swagger de `GET /clientes`, `POST /solicitacoes`, `POST /servicos` e `POST /orcamentos`.
- **Externas:** `nodemailer` (envio por SMTP); SMTP do Brevo (plano gratuito de 300 emails/dia, remetente verificado sem domínio próprio); `crypto` do Node (`randomInt`, `createHash('sha256')`, `timingSafeEqual`); índice TTL do MongoDB (`expireAfterSeconds: 0`).

## 1. Decisões técnicas

### Fechadas

- Envio por uma porta no domínio (`IEnvioEmailService`) com duas implementações: SMTP via `nodemailer` (produção, configurada por variáveis de ambiente) e uma que só escreve no log (dev e testes, usada quando o SMTP não está configurado) — funciona sem domínio próprio e trocar de provedor é trocar variáveis — descartadas: API HTTP do Resend (sem domínio só envia para o próprio dono) e API HTTP do Brevo direto (prende ao provedor) — rodada técnica de 2026-12-01 (T1).
- Códigos numa coleção própria `codigos_verificacao`, um documento por (usuário, finalidade), com TTL em `expira_em`; na conta, só `email_verificado_em` — "esqueci minha senha" e telefone reaproveitam a coleção, e o TTL limpa os vencidos — descartada: subdocumento no usuário (um por finalidade, vencidos ficam para sempre) — T2.
- O código é guardado como hash SHA-256 e comparado com `timingSafeEqual` — quem lê o banco não lê o código — descartadas: bcrypt (lentidão não protege mais nada num código de 15 min e 5 tentativas) e texto puro — T3.
- O bloqueio das três ações fica num use-case pequeno, `ExigirEmailVerificadoUseCase`, chamado pelo controller antes do use-case da ação, com a mensagem de cada ação — regra no domínio, uma linha por controller, só padrões existentes (controller chama use-case; ADR 007) — descartadas: checagem dentro dos três use-cases (muda DTOs e controllers de três recursos), middleware puro consultando o banco e middleware chamando use-case (os dois inaugurariam padrão: nenhum middleware vai ao banco nem chama use-case hoje) e claim no token (desatualizada até o próximo login) — T4 (opção D).
- HTTP: código errado, expirado, bloqueado e "já verificado" → 422 (`OperacaoNaoPermitidaError`); reenvio antes de 60 s → 429 (erro novo `AguardeReenvioError`); ação bloqueada → 403 (`AcessoProibidoError` passa a aceitar uma mensagem opcional, mantendo a atual como padrão) — T5.
- O envio no cadastro mora no `CadastrarClienteUseCase`, que chama o `EnviarCodigoVerificacaoEmailUseCase` depois de inserir e engole a falha do envio (registra no log) — os dois cadastros passam por ele (o combinado chama o de cliente) e use-case compondo use-case já existe (`CadastrarClientePrestadorUseCase`, `AceitarOrcamentoUseCase`) — decorre da spec (Q8, Q12).
- Sem documento de código (vencido pelo TTL ou nunca gerado) a confirmação responde a mensagem de código expirado — o TTL apaga o documento até ~60 s depois de vencer, e para quem usa o efeito é o mesmo — decorre da spec (CA-05).
- Reenviar substitui o documento de (usuário, finalidade): o código anterior deixa de existir, e as tentativas voltam a 5 — garante o CA-06 sem lista de códigos válidos.
- Rotas pelo ADR 011 §4 (sem id, conta do token): `POST /usuarios/email/codigo` (reenviar, 204) e `POST /usuarios/email/verificacao` com `{ codigo }` (confirmar, 204), as duas atrás do `exigeAutenticacao`.

### Em aberto

nada

### ADR novo?

sim: "Envio de email e códigos de verificação" — porta de envio com implementações SMTP e log, coleção `codigos_verificacao` com TTL e hash, e checagens de estado da conta feitas pelo controller via use-case (T4 D) como padrão para os próximos bloqueios.

## 2. Mudanças no modelo e na API (antes → depois)

### Domínio (`api/src/domain/`)

| Item | Antes | Depois |
|---|---|---|
| `Usuario` (entidade e props) | sem verificação | `emailVerificadoEm?: Date`, `emailEstaVerificado()`, `marcarEmailComoVerificado(data)` |
| `CodigoVerificacao` (entidade nova) | não existe | `idUsuario`, `finalidade`, `hashCodigo`, `expiraEm`, `tentativasErradas`, `enviadoEm`; `estaExpirado(agora)`, `estaBloqueado()`, `tentativasRestantes`, `registrarTentativaErrada()`, `segundosParaReenvio(agora)` |
| VO `FinalidadeCodigo` | não existe | `verificar_email` (padrão dos VOs de status) |
| `ICodigoVerificacaoRepository` | não existe | `buscarPorUsuarioEFinalidade`, `substituir` (upsert por usuário e finalidade), `atualizar`, `remover` |
| `IEnvioEmailService` (porta nova) | não existe | `enviar({ para, assunto, texto })` |
| `EnviarCodigoVerificacaoEmailUseCase` | não existe | recusa "já verificado" (422) e reenvio antes de 60 s (429); gera, guarda o hash e envia |
| `ConfirmarCodigoVerificacaoEmailUseCase` | não existe | recusa já verificado, ausente/expirado, bloqueado; conta tentativa errada; acerto marca o usuário e remove o código |
| `ExigirEmailVerificadoUseCase` | não existe | `execute(idUsuario, mensagem)`: `AcessoProibidoError(mensagem)` se não verificado |
| `CadastrarClienteUseCase` | só insere | insere e chama o envio do código, sem propagar falha do envio |
| `AcessoProibidoError` | mensagem fixa | mensagem opcional (a atual como padrão) |
| `AguardeReenvioError` (erro novo) | não existe | 429, "Aguarde N segundos para pedir um novo código." |

### Infra (`api/src/infra/`)

| Item | Antes | Depois |
|---|---|---|
| model `usuarios` | sem verificação | `email_verificado_em: Date` (opcional) |
| model `codigos_verificacao` (novo) | não existe | `id_usuario`, `finalidade` (enum), `hash_codigo`, `expira_em`, `tentativas_erradas`, `enviado_em`; índice único `codigo_usuario_finalidade_unico` em `{ id_usuario, finalidade }`; TTL `codigo_expiracao_ttl` em `expira_em` |
| repositório de códigos | não existe | implementação MongoDB + mapper |
| envio de email | não existe | `SmtpEnvioEmailService` (`nodemailer`) e `LogEnvioEmailService`; escolha no `container.ts` pela presença de `EMAIL_SMTP_HOST` |
| `shared/config.ts` e `.env.example` | sem email | `EMAIL_SMTP_HOST`, `EMAIL_SMTP_PORT`, `EMAIL_SMTP_USUARIO`, `EMAIL_SMTP_SENHA`, `EMAIL_REMETENTE` |
| `package.json` | — | dependência `nodemailer` (e `@types/nodemailer`) |

### HTTP (`api/src/http/`)

| Rota | Antes | Depois | Compatível? |
|---|---|---|---|
| `POST /clientes`, `POST /clientes-prestadores` | 201 com os dados | igual; envia o código | sim |
| `POST /usuarios/email/codigo` | não existe | 204; 422 já verificado; 429 antes de 60 s; 403 sem login | sim (rota nova) |
| `POST /usuarios/email/verificacao` | não existe | 204; 422 nos erros de código; 403 sem login | sim (rota nova) |
| `GET /clientes` | perfil sem verificação | + `emailVerificado: boolean` | sim (só acrescenta campo) |
| `POST /solicitacoes`, `POST /servicos`, `POST /orcamentos` | 201 para qualquer logado | 403 com a mensagem da ação se o email não está verificado | sim no formato; **muda o comportamento** para contas não verificadas |

## 3. Impacto

**Quem usa o que muda:**

| Item alterado | Quem usa | O que acontece com quem usa |
|---|---|---|
| `CadastrarClienteUseCase` | `CadastrarClientePrestadorUseCase`, controller de cliente, `container.ts` | ganha dependência do envio; testes do cadastro passam a mockar o envio |
| controllers de solicitação, serviço e orçamento | rotas `POST` dos três recursos, `container.ts` | ganham o `ExigirEmailVerificadoUseCase`; testes dos controllers mockam a checagem |
| `ClientePerfilDto` e `ClienteMapper.paraPerfilDto` | `GET /clientes`, `PUT /clientes` | resposta ganha `emailVerificado` |
| `AcessoProibidoError` | use-cases que lançam sem mensagem | nada muda (mensagem padrão mantida) |
| front (`web/`) | cadastro, login, criar solicitação/serviço/orçamento | precisa da tela do código e de tratar o 403; o front será refeito (fora desta spec) |

### Impacto

- **Contrato da API:** sim — duas rotas novas, `emailVerificado` em `GET /clientes`, 403 novo nas três criações; Swagger e `api/docs/Rotas.md`.
- **Banco:** sim — campo `email_verificado_em` em `usuarios` e coleção `codigos_verificacao` com dois índices nomeados; sem migração (contas de dev nascem não verificadas; o banco de dev é recriado com `docker compose down -v` + `npm run seed`).
- **Front:** sim — tela do código e tratamento do 403 (o front atual será refeito; não entra nesta spec).
- **Permissões e segurança:** sim — conta não verificada perde as três criações; código guardado com hash, limite de tentativas e de reenvio.
- **Testes existentes que mudam de propósito:** sim — `cadastrar-cliente` e `cadastrar-cliente-prestador` (dependência do envio), controllers de solicitação, serviço e orçamento (checagem antes do use-case), `cliente.controller` e mapper (campo novo).
- **Documentação:** sim — ADR novo, Swagger, `api/docs/Rotas.md`, `api/.env.example` e README (variáveis de email).

## 4. Riscos

| Risco | Como evitar |
|---|---|
| Sem conta no Brevo, produção não envia nada | sem `EMAIL_SMTP_HOST` a API usa o envio de log; a conta e o remetente verificado são passo do Juno antes do deploy, registrado na task 01 |
| Email cai no spam (remetente sem domínio próprio) | texto curto, sem link; registrar no ADR que domínio próprio com SPF/DKIM é a melhoria |
| Cadastro e envio sem transação (ver ADR 013) | a falha do envio não desfaz o cadastro, de propósito (Q12); o reenvio cobre |
| TTL apaga o código com atraso de até ~60 s | a expiração é conferida pela entidade (`estaExpirado`), não pelo TTL; o TTL só limpa |
| Duas requisições de reenvio simultâneas | índice único por (usuário, finalidade) e `substituir` por upsert: sobra um código só |
| Contas de dev existentes ficam bloqueadas | recriar o banco de dev; não há dados reais |

## 5. Estratégia de testes

- **Unitários:** `CodigoVerificacao` (expiração, bloqueio, tentativas restantes, segundos para reenvio), métodos novos do `Usuario`, VO `FinalidadeCodigo`, os três use-cases novos com relógio fixo e envio mockado, `CadastrarClienteUseCase` (envio chamado; falha engolida), os três controllers (checagem antes do use-case, use-case não chamado quando recusa), controller e mapper de cliente, `AcessoProibidoError` com e sem mensagem.
- **Integração:** repositório de códigos (upsert substitui, índices nomeados existem, TTL declarado), `errorHandler` com o 429.
- **Códigos HTTP e erros de domínio:**
  - CA-01, CA-12 → cadastro 201; o envio é chamado (CA-01) ou falha sem erro (CA-12).
  - CA-02 → 204; CA-03, CA-15 → `OperacaoNaoPermitidaError` 422 com as tentativas restantes; CA-04, CA-05, CA-08 → `OperacaoNaoPermitidaError` 422.
  - CA-06 → 204 e o código anterior falha na confirmação; CA-07 → `AguardeReenvioError` 429.
  - CA-09, CA-10, CA-11 → `AcessoProibidoError` 403 com a mensagem da ação, sem chamar o use-case da ação.
  - CA-13 → `GET /clientes` 200 com `emailVerificado`; CA-14 → login e consultas sem checagem (testes atuais continuam passando).
  - CA-16 → 403 do `exigeAutenticacao` (teste de rota confere o middleware nas duas rotas).
- **Mutação manual:** limite de 5 tentativas (4 e 6), validade de 15 min, intervalo de 60 s, comparação do hash, ordem checagem → use-case nos controllers, engolir a falha do envio só no cadastro (não no reenvio).
- Valores esperados escritos à mão; nunca comparar a saída com o mesmo mapper que a gera.

## 6. Tasks

- [01 — Código enviado no cadastro](tasks/01-codigo-no-cadastro.md) — bloqueada por: nenhuma — cobre: CA-01, CA-12, CA-13
- [02 — Confirmar o código](tasks/02-confirmar-o-codigo.md) — bloqueada por: 01 — cobre: CA-02, CA-03, CA-04, CA-05, CA-08, CA-15, CA-16
- [03 — Reenviar o código](tasks/03-reenviar-o-codigo.md) — bloqueada por: 01 — cobre: CA-06, CA-07, CA-08, CA-16
- [04 — Bloquear as três ações](tasks/04-bloquear-as-tres-acoes.md) — bloqueada por: 01 — cobre: CA-09, CA-10, CA-11, CA-14
- [05 — ADR e Rotas.md](tasks/05-adr-e-rotas.md) — bloqueada por: 02, 03, 04 — cobre: nenhum

Notas da lista:

- **02 e 03** mexem no mesmo controller e no mesmo arquivo de rotas de usuário: não rodar em paralelo.
- **01:** a checagem manual com o SMTP real depende da conta no Brevo e do remetente verificado (passo do Juno); sem ela, a checagem usa o envio de log.
