# Task: Limpar o que foi inventado no cadastro

- **Status:** `concluída`
- **Criado em:** 2026-12-05
- **Atualizado em:** 2026-12-05 — concluída (aprovada pelo Juno)
- **Tipo:** `refactor`
- **Alcance:** `só front`
- **Modo:** `agente implementa, Juno revisa`
- **Spec:** [spec.md](../spec.md) · [design.md](../design.md)
- **Bloqueada por:** nenhuma
- **Branch:** `refactor/juno/fluxo-principal-da-demo-16`

## 1. Contexto e critérios

### Problema

O cadastro foi gerado por IA e inventou o que a plataforma não tem: entrar com Google, Apple e Microsoft;
cards de "Segurança Total" (transações protegidas, profissionais verificados) e "Velocidade Pulse"; o selo
"CORPORATIVO TOP SERTIFLO"; o subtítulo "a maior rede de prestadores da região"; uma caixa obrigatória de
aceite de termos "do ServiFlow", sem documento de termos (e a API ignora o `aceiteTermos`); o rótulo
"E-mail corporativo ou pessoal", o placeholder `exemplo@serviflow.com` e um rodapé de links `href="#"`. A tela
também está fora da base visual: emojis no lugar de ícones, classes próprias de campo e botão, e 83 achados
na busca da seção 4 do guia de front.

### Objetivo

O cadastro mostra só o que existe, com textos verdadeiros, e fica na base visual como o login (task
`15-limpar-login.md`): campos `.campo`, olho na `.campo__acao`, botão e erro nas classes globais, ícones do
Font Awesome e a busca da seção 4 vazia para a pasta do cadastro. O envio continua indo para a mesma rota,
sem o `aceiteTermos`.

### Referências

- Spec: "Entra" (limpeza do login e do cadastro), "Fica fora" (defeitos do cadastro além do WhatsApp) e a
  decisão fechada "Login e cadastro entram só com a limpeza do que foi inventado".
- Design: nota da 24 (o campo WhatsApp do cadastro é dela).
- Task `15-limpar-login.md`: o modelo da tela de entrada na base visual.

### Critérios de aceite

- CA-22 — a parte da tela de cadastro: "WhatsApp (opcional)" e o cadastro sem número (a API já guarda e não
  exige, pela 23). A limpeza em si não tem `CA-NN`: a prova é a suíte nova do cadastro (seção 3), o build e a
  busca da seção 4 do guia vazia.

## 2. O que fazer nesta tarefa

### Fica fora

- A janela que pede o WhatsApp antes do pedido e do orçamento (CA-23): task 24.
- O efeito do seletor Cliente/Prestador: a API ignora o `perfilEscolhido` e sempre cria as duas contas, e o
  login leva quem tem `idPrestador` ao hub do prestador. Mudar isso é a mudança de banco que o Juno quer
  avaliar (vira spec própria); aqui o seletor ganha o visual novo e só decide a área de destino depois do cadastro.
- A senha com mínimo de 8 no cadastro e de 6 no login.
- Documento de termos de uso e política de privacidade (depois da demo).

### Decisões

- A tela inteira passa para a base visual, como o login: `.formulario`, `.campo`, `.campo__acao` no olho,
  `.btn btn--primario btn--bloco`, `.aviso aviso--erro`, Font Awesome no lugar dos emojis e dos SVGs; o que é
  só da tela (hero, painel, seletor de perfil) fica no SCSS dela com `var(--…)` — segue a decisão Q1 B da
  15 (abertura, 2026-12-05).
- Sem os botões Google, Apple e Microsoft, o divisor "Ou entre com" e o rodapé de links; rótulo "E-mail",
  placeholder `voce@email.com` e "Esconder senha" no olho — seguem as decisões da 15.
- Hero igual ao do login: saem os dois cards e o selo; ficam o logo, "IMPULSIONE SEU TRABALHO" e o título,
  com a descrição do login ("Peça orçamentos a prestadores da sua região e combine o serviço direto pelo
  WhatsApp."), no meio da altura — descartado: cards com textos verdadeiros (mais texto para revisar) —
  rodada da abertura, Q1 A, 2026-12-05.
- Sai a caixa de aceite de termos, com o `aceiteTermos` do formulário e do `CadastroPayload` — descartado:
  manter a caixa trocando a marca (cita documentos que não existem) — Q2 A, 2026-12-05.
- Subtítulo "Peça orçamentos ou ofereça seus serviços." — Q3 A, 2026-12-05.
- Botão "Criar conta" (com "Criando conta..." durante o envio) — descartado: "Cadastrar agora" — Q4 A,
  2026-12-05.
- O campo WhatsApp vira opcional: "(opcional)" na `.campo__dica`, sem `Validators.required` e sem a mensagem
  de obrigatório, uma `.campo__ajuda` dizendo que o número é pedido no primeiro pedido ou orçamento, e o envio
  sem o campo quando ele fica em branco — descartado: deixar na 24, junto da janela (a decisão do `design.md`)
  — revisão do Juno, 2026-12-05. Risco aceito: até a 24, conta nova sem número recebe o 422 da 23 ao fazer
  pedido ou orçamento.
- O erro do envio mostra a `message` que a API devolve (ex.: "Este cadastro já existe.", WhatsApp inválido); sem
  ela, continua a mensagem genérica — pedido do Juno na revisão, 2026-12-05: a genérica escondeu um 422.
- Depois do cadastro, a tela entra com o mesmo e-mail e senha (salva o token) e leva à área do perfil escolhido
  no seletor (Cliente → `/cliente/home`, Prestador → `/prestador/hub`); se só a entrada falhar, vai para o
  login, como antes. Sai o `state.mensagem` que ia para o login, que nunca a mostrou — descartados: task avulsa
  depois da 16 e o destino pelo token (sempre o hub) — revisão do Juno, Q1 A e Q2 A, 2026-12-05;
  `design.md` atualizado.
- O seletor Cliente/Prestador fica, com o visual migrado (Font Awesome no lugar dos emojis,
  `aria-pressed` no escolhido), e o `perfilEscolhido` continua no envio — descartado: tirar o seletor até a
  mudança de banco (teria de voltar se ela vier antes da demo) — Q5 A, 2026-12-05 (na revisão, ele passou também a decidir a área de destino depois do cadastro).
- O que o login e o cadastro têm em comum (página, duas colunas, hero, painel, título, subtítulo e link para a
  outra tela) vira o arquivo global `web/src/styles/_entrada.scss`, com classes `.entrada__…`, usado pelas
  duas telas; o SCSS de cada tela fica só com o que é dela — descartados: componente de layout compartilhado
  (mexe nas rotas ou embrulha as telas, mais trabalho) e duplicar o SCSS do login no cadastro (regra de não
  duplicar estilos) — rodada na implementação, Q1 A, 2026-12-05.
- Sai o logo repetido no painel do formulário (o hero já tem o logo; no celular aparecia duas vezes) — Q2 A,
  2026-12-05.
- O perfil escolhido no seletor fica com o texto navy sobre o laranja, não branco (2,3:1) — regra 7 do guia
  de front.

### Em aberto

nada

### Passos

1. Criar `cadastro.component.spec.ts` com os testes da seção 3 (os de limpeza e de classes falham hoje).
2. HTML: tirar o que foi inventado (Decisões); campos no padrão `.campo`, olho com `.campo__acao`, botão
   `.btn btn--primario btn--bloco`, erro em `.aviso aviso--erro` (sem o `style` inline); ícones do Font
   Awesome no hero, nos campos, no seletor e no botão.
3. TS: sem `aceiteTermos`; `FaIconComponent`, objeto `icones` e `senhaVisivel` como `signal` (o app é
   zoneless).
4. `cadastro.model.ts`: sem `aceiteTermos`.
5. `_entrada.scss` com o que o login e o cadastro têm em comum, importado no `styles.scss` e citado no guia
   de front; o login passa a usar essas classes (sem mudar o visual) e perde do SCSS dele o que foi para lá.
6. SCSS do cadastro: só o seletor de perfil, com variáveis; o resto sai.
7. Build, testes, busca da seção 4, busca de classe órfã, mutação manual.

### Ler antes de começar

- `web/src/app/features/auth/cadastro/cadastro.component.html`
- `web/src/app/features/auth/cadastro/cadastro.component.scss`
- `web/src/app/features/auth/cadastro/cadastro.component.ts`
- `web/src/app/core/models/cadastro.model.ts`
- `web/src/app/features/auth/login/login.component.html` e `login.component.spec.ts` (modelo da 15)

### Arquivos previstos

- Criado: `web/src/app/features/auth/cadastro/cadastro.component.spec.ts`.
- Criado também: `web/src/styles/_entrada.scss`.
- Alterados: `cadastro.component.html`, `cadastro.component.scss` e `cadastro.component.ts` (em
  `web/src/app/features/auth/cadastro/`), `web/src/app/core/models/cadastro.model.ts`;
  `login.component.html`, `login.component.scss` e `login.component.ts` (em `web/src/app/features/auth/login/`;
  o `.scss` e o `styleUrl` saem se nada sobrar), `web/src/styles.scss`, `.agents/docs/guides/front.md`;
  o `design.md` da spec (o CA-22 da tela passa da 24 para a 16).

### Não deve mudar

- `web/src/app/core/services/auth.service.ts` (a rota `POST /clientes-prestadores`) e a API.
- O visual e o comportamento do login (só trocam as classes); as classes globais que já existem em
  `web/src/styles/`.

Precisou alterar um arquivo fora dos previstos, uma dependência, um schema ou um contrato da API?
Pare e avise antes: isso é mudança de escopo e precisa ser aprovada (e registrada nesta task).

### Impacto

- **Contrato da API:** não — o front para de mandar o `aceiteTermos`, que a API já ignora.
- **Banco:** não
- **Front:** sim — o cadastro perde os itens inventados e a caixa de termos e passa para a base visual;
  login e cadastro passam a usar as classes globais `.entrada__…`.
- **Permissões e segurança:** não
- **Testes existentes que mudam de propósito:** não — o cadastro não tem `.spec.ts` (procurado por
  "CadastroComponent" e "aceiteTermos" nos `.spec.ts` de `web/src`); o `login.component.spec.ts` não cita as
  classes que mudam e precisa continuar verde.
- **Documentação:** sim — `_entrada.scss` na tabela e uma seção curta no guia de front.

Teste que quebrar e não estiver no eixo de testes é regressão até prova em contrário.

## 3. Como validar o que foi feito

**Antes de começar:** rode as suítes abaixo e anote o resultado no Andamento (o `app.spec.ts` já falha,
"should render title").

| Critério | Teste que prova |
|---|---|
| nenhum | `cadastro.component.spec.ts` — "não mostra o que foi inventado: entrar com rede social, cards, selo, termos, rodapé e outra marca" |
| nenhum | `cadastro.component.spec.ts` — "usa as classes globais de formulário, campo, botão e aviso" |
| nenhum | `cadastro.component.spec.ts` — "mostra e esconde a senha pelo botão do olho" |
| nenhum | `cadastro.component.spec.ts` — "envia os dados com o perfil escolhido, sem aceite de termos, entra e leva à área do perfil" |
| nenhum | `cadastro.component.spec.ts` — "leva ao login quando o cadastro dá certo e só a entrada falha" |
| nenhum | `cadastro.component.spec.ts` — "mostra o motivo que a API devolve quando recusa o cadastro" |
| CA-22 | `cadastro.component.spec.ts` — "cadastra sem o WhatsApp, marcado como opcional, sem mandar o campo (CA-22)" |

Comandos (Docker `node:22` com `--memory=1500m`, da raiz do projeto):

- `rtk docker run --rm --memory=1500m -v "$PWD/web":/app -w /app node:22 npx ng build` (depois, apagar
  `web/dist` pelo Docker, porque ele é criado como root)
- `rtk docker run --rm --memory=1500m -v "$PWD/web":/app -w /app node:22 npx ng test --watch=false`
- Busca da seção 4 do guia, que deve sair vazia (larguras e grades da tela ficam de fora, regra 4):
  `rtk grep -rnE "#[0-9a-fA-F]{3,6}\b|rgba?\(|(padding|margin|gap|radius|font-size|box-shadow|border)[^;]*[0-9](px|rem|em)" web/src/app/features/auth/cadastro --include="*.scss"`
- **Mutação manual:** (1) devolver o botão "Microsoft"; (2) voltar o input do nome sem `.campo__controle`;
  (3) deixar o `type` da senha fixo em `password`; (4) mandar o perfil fixo `'cliente'` no envio;
  (5) devolver o `Validators.required` do WhatsApp; (6) mandar o `whatsapp` vazio; (7) tirar o "(opcional)";
  (8) mostrar sempre a mensagem genérica no erro; (9) não salvar o token; (10) destino fixo no hub;
  (11) sem a volta ao login quando a entrada falha.
  Todos devem ser pegos pela suíte do cadastro.
- **Checagem manual:** `http://localhost:4200/cadastro` em desktop e celular: hero como o do login, seletor
  de perfil com o escolhido destacado, olho, erros dos campos ao enviar vazio; criar uma conta nova e entrar
  com ela; o login igual ao que a 15 entregou.

A task só está concluída com todos os comandos passando e a evidência registrada no fechamento.
"Terminei" sem evidência não conta: se uma checagem não pôde ser feita, diga qual e por quê.

## 4. Andamento

- 2026-12-05 — iniciar: aprovada pelo Juno; branch `refactor/juno/fluxo-principal-da-demo-16` criada a partir da `main` no commit de base `1d6b0cfb`.
- 2026-12-05 — base de achados da governança (2):

```text
.agents/docs/specs/2026-12-01-fluxo-principal-da-demo/spec.md [AVISO] md.criterio-lacuna critério: sequência com lacuna (CA-10); ok se foi removido numa atualização
.agents/skills/spec/SKILL.md [AVISO] governanca.skill-pendente pendência: skill 'adr' citada, ainda não existe
```

- 2026-12-05 — antes: `ng test` 18 arquivos / 146 testes passando, 1 falha já existente (`app.spec.ts`,
  "should render title"); `ng build` ok. `cadastro.component.spec.ts` criado primeiro: os 4 testes falham no
  código antigo.
- 2026-12-05 — escopo: o hero igual ao do login duplicaria cerca de 120 linhas de SCSS; o Juno decidiu o
  `_entrada.scss` global (Q1 A) e tirar o logo do painel (Q2 A).
- 2026-12-05 — `_entrada.scss` criado; login e cadastro nas classes `.entrada__…`; o `login.component.scss`
  ficou vazio e saiu (com o `styleUrl`); o cadastro ficou só com o seletor de perfil. No TS do cadastro,
  `perfilSelecionado`, `senhaVisivel` e `submitted` viraram `signal` (app zoneless) e saiu o `CommonModule`,
  sem uso.
- 2026-12-05 — depois: `ng test` 19 arquivos / 150 testes passando, a mesma falha já existente (a suíte do
  login, da 15, continua com os 4 verdes); `ng build` ok; busca da seção 4 vazia no cadastro, no login e no
  `_entrada.scss`. Mutação: 4 mutantes, 4 mortos.
- 2026-12-05 — classes órfãs: `rtk grep` por `login-page`, `cadastro-page`, `hero-card`, `form-panel`,
  `field__`, `btn-social`, `signup-link`, `signin-link`, `perfil-toggle`, `terms-row`, `corp-badge` e
  `feature-card` em `web/src` só acha o `field__` local de Meus serviços (fora desta task).
- 2026-12-05 — conferido no navegador, em 1280×860 e 375×812: login e cadastro com o mesmo hero e o mesmo
  painel, o seletor com o escolhido em laranja e texto navy, sem o logo repetido.
- 2026-12-05 — revisão do Juno: o WhatsApp do cadastro passa a opcional nesta task (veio da 24; `design.md`
  atualizado). Teste novo do CA-22; mutação: 3 mutantes (required de volta, `whatsapp` vazio no envio, sem
  "(opcional)"), 3 mortos. `ng test` 19 arquivos / 151 testes passando, a mesma falha já existente; `ng build`
  ok.
- 2026-12-05 — revisão do Juno: o cadastro dele deu 422 com a mensagem genérica. Pela API local, o número dele
  é válido (com e sem o hífen; contas `teste.agente.16@exemplo.com` e `teste.agente.16b@exemplo.com` criadas
  no banco de desenvolvimento) e e-mail repetido devolve 422 "Este cadastro já existe.". O erro passou a
  mostrar a `message` da API; teste novo e mutação: 1 mutante, 1 morto. `ng test` 19 arquivos / 153 testes,
  152 passando e a mesma falha já existente; `ng build` ok.
- 2026-12-05 — revisão do Juno: entrar direto depois do cadastro, na área do perfil escolhido (Q1 A, Q2 A);
  `design.md` atualizado. Teste novo da falha na entrada; mutação: 3 mutantes (sem salvar o token, destino
  fixo, sem a volta ao login), 3 mortos. `ng test` 19 arquivos / 154 testes, 153 passando e a mesma falha já
  existente; `ng build` ok.
- 2026-12-05 — encerrada: aprovada pelo Juno; governança sem erro novo (2 antigos).

## 5. Fechamento

- **O que foi feito:** o cadastro perdeu os botões Google, Apple e Microsoft, os cards e o selo do hero, a caixa
  de termos (com o `aceiteTermos` do formulário e do modelo), o logo repetido, o rodapé e os textos de outra
  marca, de e-mail corporativo e de "maior rede"; ganhou o subtítulo e o botão "Criar conta". Passou para a
  base visual, como o login: o que as duas telas têm em comum virou o `_entrada.scss` global, e o seletor de
  perfil ganhou o visual novo (o perfil continua indo no envio). O WhatsApp ficou opcional (CA-22, parte
  da tela, vinda da 24), o erro do envio mostra o motivo que a API devolve, e depois do cadastro a pessoa já
  entra, na área do perfil escolhido.
- **Arquivos alterados:** os previstos depois da mudança de escopo: `cadastro.component.html`, `.scss`, `.ts` e o
  `.spec.ts` novo, `cadastro.model.ts`, `login.component.html` e `.ts`, `login.component.scss` (apagado),
  `_entrada.scss` (novo), `styles.scss`, `front.md`, o `design.md` da spec; mais esta task.
- **Decisões tomadas no caminho:** `_entrada.scss` e a saída do logo do painel (Q1 A e Q2 A, registradas em
  Decisões); o WhatsApp opcional veio da 24 na revisão, com o `design.md` atualizado; o botão de envio continua desabilitado com o formulário inválido, como antes (o login não faz
  isso, mas mudar seria comportamento, fora de "limpeza"); `CommonModule` saiu do cadastro por não ter uso.
- **Testes antes de começar:** `ng test` 18 arquivos / 146 testes passando, 1 falha já existente
  (`app.spec.ts`, "should render title"); `ng build` ok.
- **Testes no fim:** `ng test` 19 arquivos / 153 testes passando, a mesma falha já existente; `ng build` ok;
  busca da seção 4 vazia (cadastro, login e `_entrada.scss`). Mutação: 4 mutantes (botão "Microsoft" de
  volta, nome sem `.campo__controle`, senha com `type` fixo, perfil fixo em `'cliente'`), 4 mortos; mais 3 do
  WhatsApp opcional (required de volta, `whatsapp` vazio no envio, sem "(opcional)"), 3 mortos; mais 1 do
  erro (mensagem genérica sempre), 1 morto; mais 3 da entrada direta (sem salvar o token, destino fixo, sem a
  volta ao login), 3 mortos.
- **Evidência por critério:** CA-22 → teste "cadastra sem o WhatsApp, marcado como opcional, sem mandar o
  campo (CA-22)" passando; do erro, "mostra o motivo que a API devolve…" passando; da limpeza, os 4 testes de `cadastro.component.spec.ts` passando
  ("não mostra o que foi inventado…", "usa as classes globais…", "mostra e esconde a senha…", "envia os dados
  com o perfil escolhido…") e os 4 do login, da 15, continuam verdes.
- **Checagens não feitas:** criar uma conta nova pela tela (com Cliente e com Prestador) fica para a revisão do Juno
  (conferi o visual das duas telas no desktop e no celular).
- **Ficou para depois:** a janela que pede o WhatsApp (task 24; até lá, conta nova sem número recebe 422 no
  pedido e no orçamento); o efeito do seletor de perfil (mudança de banco, no
  estacionamento do Juno); termos e privacidade (depois da demo); Meus serviços ainda com classes `field__`
  próprias.
- **Commits entregues:**

  ```text
  refactor(web): Junta os estilos das telas de entrada num arquivo global

  - _entrada.scss com a página, o hero e o painel do login e do
    cadastro, citado no guia de front;
  - o login passa a usar essas classes, sem mudar o visual, e perde o
    SCSS próprio.

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/16-limpar-cadastro.md
  ```

  Arquivos:
  - `web/src/styles/_entrada.scss`
  - `web/src/styles.scss`
  - `.agents/docs/guides/front.md`
  - `web/src/app/features/auth/login/login.component.html`
  - `web/src/app/features/auth/login/login.component.scss`
  - `web/src/app/features/auth/login/login.component.ts`

  ```text
  refactor(auth): Leva o cadastro para a base visual sem o que foi inventado

  - saem Google, Apple e Microsoft, os cards e o selo do hero, a caixa
    de termos, o logo repetido, o rodapé e os textos de outra marca;
  - campos, olho, botão ("Criar conta") e erro nas classes globais,
    ícones do Font Awesome e o hero igual ao do login;
  - seletor de perfil com o visual novo; o envio sem o aceiteTermos;
  - WhatsApp opcional (CA-22): sem o campo no envio quando fica em
    branco;
  - o erro do envio mostra o motivo que a API devolve;
  - depois do cadastro, já entra e vai para a área do perfil escolhido.

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/16-limpar-cadastro.md
  ```

  Arquivos:
  - `web/src/app/features/auth/cadastro/cadastro.component.html`
  - `web/src/app/features/auth/cadastro/cadastro.component.scss`
  - `web/src/app/features/auth/cadastro/cadastro.component.ts`
  - `web/src/app/features/auth/cadastro/cadastro.component.spec.ts`
  - `web/src/app/core/models/cadastro.model.ts`

  ```text
  docs(auth): Fecha a task de limpar o que foi inventado no cadastro

  - fechamento da task 16 com os testes de antes e depois e a mutação;
  - escopo com o _entrada.scss, sem o logo repetido e com o WhatsApp
    opcional, que passa da 24 para a 16 no design da spec.

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/16-limpar-cadastro.md
  ```

  Arquivos:
  - `.agents/docs/specs/2026-12-01-fluxo-principal-da-demo/tasks/16-limpar-cadastro.md`
  - `.agents/docs/specs/2026-12-01-fluxo-principal-da-demo/design.md`
