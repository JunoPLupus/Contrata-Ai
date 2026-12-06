# Task: Limpar o que foi inventado no cadastro

- **Status:** `aberta`
- **Criado em:** 2026-12-05
- **Atualizado em:** 2026-12-05 — criação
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

Nenhum: limpeza pedida pela spec, sem `CA-NN`. A prova é a suíte nova do cadastro (seção 3), o build e a busca
da seção 4 do guia vazia.

## 2. O que fazer nesta tarefa

### Fica fora

- O campo WhatsApp: "WhatsApp (opcional)" e a saída do `Validators.required` são da task 24 (CA-22). Aqui
  ele só troca de classes e de ícone; rótulo, validação e mensagem ficam como estão.
- O efeito do seletor Cliente/Prestador: a API ignora o `perfilEscolhido` e sempre cria as duas contas, e o
  login leva quem tem `idPrestador` ao hub do prestador. Mudar isso é a mudança de banco que o Juno quer
  avaliar (vira spec própria); aqui o seletor muda só o visual.
- A senha com mínimo de 8 no cadastro e de 6 no login; a mensagem de sucesso que o cadastro manda ao login
  (`state.mensagem`), que o login não mostra.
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
- O seletor Cliente/Prestador fica, só com o visual migrado (Font Awesome no lugar dos emojis,
  `aria-pressed` no escolhido), e o `perfilEscolhido` continua no envio — descartado: tirar o seletor até a
  mudança de banco (teria de voltar se ela vier antes da demo) — Q5 A, 2026-12-05.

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
5. SCSS do cadastro: apagar as regras que saíram e trocar o que fica por variáveis (breakpoints por `bp.`).
6. Build, testes, busca da seção 4, busca de classe órfã, mutação manual.

### Ler antes de começar

- `web/src/app/features/auth/cadastro/cadastro.component.html`
- `web/src/app/features/auth/cadastro/cadastro.component.scss`
- `web/src/app/features/auth/cadastro/cadastro.component.ts`
- `web/src/app/core/models/cadastro.model.ts`
- `web/src/app/features/auth/login/login.component.html` e `login.component.spec.ts` (modelo da 15)

### Arquivos previstos

- Criado: `web/src/app/features/auth/cadastro/cadastro.component.spec.ts`.
- Alterados: `cadastro.component.html`, `cadastro.component.scss` e `cadastro.component.ts` (em
  `web/src/app/features/auth/cadastro/`), `web/src/app/core/models/cadastro.model.ts`.

### Não deve mudar

- `web/src/app/core/services/auth.service.ts` (a rota `POST /clientes-prestadores`) e a API.
- O campo WhatsApp: rótulo, `Validators.required` e mensagem (task 24).
- O login e as classes globais de `web/src/styles/`.

Precisou alterar um arquivo fora dos previstos, uma dependência, um schema ou um contrato da API?
Pare e avise antes: isso é mudança de escopo e precisa ser aprovada (e registrada nesta task).

### Impacto

- **Contrato da API:** não — o front para de mandar o `aceiteTermos`, que a API já ignora.
- **Banco:** não
- **Front:** sim — o cadastro perde os itens inventados e a caixa de termos e passa para a base visual.
- **Permissões e segurança:** não
- **Testes existentes que mudam de propósito:** não — o cadastro não tem `.spec.ts` (procurado por
  "CadastroComponent" e "aceiteTermos" nos `.spec.ts` de `web/src`).
- **Documentação:** não

Teste que quebrar e não estiver no eixo de testes é regressão até prova em contrário.

## 3. Como validar o que foi feito

**Antes de começar:** rode as suítes abaixo e anote o resultado no Andamento (o `app.spec.ts` já falha,
"should render title").

| Critério | Teste que prova |
|---|---|
| nenhum | `cadastro.component.spec.ts` — "não mostra o que foi inventado: entrar com rede social, cards, selo, termos, rodapé e outra marca" |
| nenhum | `cadastro.component.spec.ts` — "usa as classes globais de formulário, campo, botão e aviso" |
| nenhum | `cadastro.component.spec.ts` — "mostra e esconde a senha pelo botão do olho" |
| nenhum | `cadastro.component.spec.ts` — "envia os dados com o perfil escolhido, sem aceite de termos, e leva ao login" |

Comandos (Docker `node:22` com `--memory=1500m`, da raiz do projeto):

- `rtk docker run --rm --memory=1500m -v "$PWD/web":/app -w /app node:22 npx ng build` (depois, apagar
  `web/dist` pelo Docker, porque ele é criado como root)
- `rtk docker run --rm --memory=1500m -v "$PWD/web":/app -w /app node:22 npx ng test --watch=false`
- Busca da seção 4 do guia, que deve sair vazia (larguras e grades da tela ficam de fora, regra 4):
  `rtk grep -rnE "#[0-9a-fA-F]{3,6}\b|rgba?\(|(padding|margin|gap|radius|font-size|box-shadow|border)[^;]*[0-9](px|rem|em)" web/src/app/features/auth/cadastro --include="*.scss"`
- **Mutação manual:** (1) devolver o botão "Microsoft"; (2) voltar o input do nome sem `.campo__controle`;
  (3) deixar o `type` da senha fixo em `password`; (4) mandar o perfil fixo `'cliente'` no envio. Os quatro
  devem ser pegos pela suíte do cadastro.
- **Checagem manual:** `http://localhost:4200/cadastro` em desktop e celular: hero como o do login, seletor
  de perfil com o escolhido destacado, olho, erros dos campos ao enviar vazio; criar uma conta nova e entrar
  com ela.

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
