# Task: Cascata de categorias na tela de solicitar orçamento

- **Status:** `concluída`
- **Criado em:** 2026-12-01
- **Atualizado em:** 2026-12-01 — concluída (aprovada pelo Juno)
- **Tipo:** `fix`
- **Alcance:** `só front`
- **Modo:** `agente implementa, Juno revisa`
- **Spec:** não se aplica
- **Bloqueada por:** não se aplica
- **Branch:** `fix/juno/cascata-categorias-solicitacao`

## 1. Contexto e critérios

### Problema

Não dá para criar solicitação pela tela. O app é zoneless e `solicitar-orcamento.component.ts` grava as categorias e os prestadores em campos comuns dentro do `subscribe`, então a tela não se atualiza e mostra uma lista inventada (Elétrica, Hidráulica…, todas com `_id: ''`). Mesmo renderizando, `GET /categorias` devolve só os 9 pais, com as subcategorias aninhadas, e desde o #71 a API recusa pai no `POST /solicitacoes`.

### Objetivo

A cliente escolhe o pai e depois a subcategoria, vinda da API; o envio cria uma solicitação geral com o id da subcategoria. Falhas mostram mensagem útil.

### Referências

Achados do front para a demo de 2026-12-02 (itens 1 e 2); rodada de 2026-12-01 (preparar a demo: 5A e 6A; desta task: Q1 a Q3 e a revisão, Q1 e Q2); task `2026-11-30-exigir-subcategoria.md` (#71).

### CA-01: Categorias em cascata, vindas da API

- **Dado** `GET /categorias` devolvendo pais com `subcategorias: [{ id, nome }]`
- **Quando** a tela abre e a cliente escolhe um pai
- **Então** o select de categoria mostra só os pais da API, e o de subcategoria mostra só as subcategorias do pai escolhido (desabilitado enquanto não há pai)
- **E** trocar o pai limpa a subcategoria escolhida

### CA-02: Envio com a subcategoria

- **Dado** um pai, uma subcategoria e uma descrição válida escolhidos
- **Quando** a cliente envia
- **Então** o `POST /solicitacoes` leva `idCategoria` igual ao id da subcategoria e a tela vai para `/cliente/home`

### CA-03: Falha ao carregar as categorias

- **Dado** `GET /categorias` respondendo com erro
- **Quando** a tela abre
- **Então** aparece "Não foi possível carregar as categorias." e o select não tem nenhuma categoria além do "Selecione…"

### CA-04: A tela cria só pedido geral

- **Dado** a tela de solicitar orçamento
- **Quando** a cliente escolhe a subcategoria e envia
- **Então** a tela não oferece a escolha Geral/Direto nem o select de prestador, não busca prestadores e o `POST /solicitacoes` não leva `idPrestadorDireto`

### CA-05: Mensagem da API quando o envio falha

- **Dado** o formulário válido
- **Quando** o `POST /solicitacoes` responde erro com `message` (ex.: 422 "Escolha uma subcategoria: as categorias principais só agrupam outras.")
- **Então** a tela mostra essa mensagem; sem `message`, mostra "Erro ao enviar solicitação. Tente novamente."

## 2. O que fazer nesta tarefa

### Fica fora

- Hub do prestador e envio do orçamento (tasks próprias da demo).
- Pedido direto pelo perfil do prestador (estacionamento, depois da apresentação; parece spec: perfil e busca de prestadores). A API continua aceitando `idPrestadorDireto`.
- O campo `tipo` que o front manda e a API ignora (não atrapalha).
- Limite de 300 caracteres da descrição no front.
- `app.spec.ts` que já falha (teste gerado pelo Angular; estacionamento).

### Decisões

- Falha ao carregar categorias mostra erro e tira a lista inventada — descartada: manter a lista fixa (o envio falharia com id vazio) — rodada de 2026-12-01 (Q1).
- A tela cria só pedido geral; o botão Geral/Direto e o select de prestador saem — descartadas: esconder o botão e manter o código (código morto com teste) e manter o select (não serve para escolher entre muitos prestadores, sem busca nem perfil) — revisão de 2026-12-01 (Q1). Substitui a Q2 da abertura ("Direto entra nesta task").
- O pedido direto vai para o perfil do prestador, depois da apresentação — descartada: task antes da demo (não cabe no prazo e não é preciso no fluxo da demo) — revisão de 2026-12-01 (Q2).
- Erro do envio mostra a `message` da API, com a genérica de reserva — descartada: só a genérica (não diz o que corrigir) — Q3.
- Estado em signals (pais, pai escolhido, subcategorias como `computed`, erro de carga), porque o app é zoneless — rodada da demo (5A).

### Em aberto

nada

### Passos

1. `categoria.model.ts`: `subcategorias?: { id: string; nome: string }[]` na resposta.
2. Componente: signals no lugar dos campos; control `id_categoria_pai` (só da tela) e `id_categoria` (a subcategoria); trocar o pai zera a subcategoria; tira o botão Geral/Direto, o control de prestador e a busca de prestadores; erro de carga e `message` da API; tira a lista fixa e o `console.log`.
3. Template: select do pai e select da subcategoria (desabilitado sem pai); mensagem de erro de carga; sem o botão Geral/Direto nem o select de prestador.
4. `solicitar-orcamento.component.spec.ts` com a API simulada (`HttpTestingController`), um teste por critério.
5. Checagem manual no navegador com as contas do `seed:demo`.

### Ler antes de começar

- `web/src/app/features/cliente/solicitar-orcamento/solicitar-orcamento.component.ts`
- `web/src/app/features/cliente/solicitar-orcamento/solicitar-orcamento.component.html`
- `web/src/app/core/services/solicitacoes.service.ts`
- `web/src/app/core/models/categoria.model.ts`
- `web/src/app/app.spec.ts`
- `api/src/http/docs/swagger.config.ts`

### Arquivos previstos

- criados: `web/src/app/features/cliente/solicitar-orcamento/solicitar-orcamento.component.spec.ts`
- alterados: `solicitar-orcamento.component.ts`, `solicitar-orcamento.component.html` (e `.scss` só se o select desabilitado precisar de estilo), `web/src/app/core/models/categoria.model.ts`

### Não deve mudar

- A API (rotas, DTOs, Swagger); `solicitacoes.service.ts` (as chamadas já batem com o contrato); as outras telas que usam `Categoria`.

Precisou alterar um arquivo fora dos previstos, uma dependência, um schema ou um contrato da API?
Pare e avise antes: isso é mudança de escopo e precisa ser aprovada (e registrada nesta task).

### Impacto

- **Contrato da API:** não
- **Banco:** não
- **Front:** sim — tela de solicitar orçamento com cascata pai → subcategoria, só pedido geral, erro de carga e mensagem da API
- **Permissões e segurança:** não
- **Testes existentes que mudam de propósito:** não (o front só tem o `app.spec.ts`, que não toca nesta tela)
- **Documentação:** não

Teste que quebrar e não estiver no eixo de testes é regressão até prova em contrário.

## 3. Como validar o que foi feito

**Antes de começar:** rode as suítes que a task afeta (lista abaixo) e anote o resultado no
Andamento. Assim, o que já estava quebrado não se confunde com o que a task quebrou.

| Critério | Teste que prova |
|---|---|
| CA-01 | `solicitar-orcamento.component.spec.ts` — "deve mostrar os pais da API e as subcategorias do pai escolhido (CA-01)" |
| CA-02 | `solicitar-orcamento.component.spec.ts` — "deve enviar o id da subcategoria e voltar para a home (CA-02)" |
| CA-03 | `solicitar-orcamento.component.spec.ts` — "deve avisar quando as categorias não carregam (CA-03)" |
| CA-04 | `solicitar-orcamento.component.spec.ts` — "deve criar só pedido geral, sem escolha de prestador (CA-04)" |
| CA-05 | `solicitar-orcamento.component.spec.ts` — "deve mostrar a mensagem da API quando o envio falha (CA-05)" |

Comandos (em `web/`, Docker `node:22`):

- `rtk npx ng test --watch=false`
- `rtk npx ng build`
- **Mutação manual:** subcategorias de todos os pais juntas; trocar o pai sem limpar a subcategoria; enviar o id do pai; categorias gravadas em campo comum (sem signal); ignorar a `message` da API; voltar a mandar `idPrestadorDireto`.
- **Checagem manual:** no navegador, com a cliente do `seed:demo`, criar uma solicitação em "Reformas e construção → Pedreiro" e conferir que não há escolha Geral/Direto.

A task só está concluída com todos os comandos passando e a evidência registrada no fechamento.
"Terminei" sem evidência não conta: se uma checagem não pôde ser feita, diga qual e por quê.

## 4. Andamento

- 2026-12-01 — iniciar: aprovada pelo Juno; branch `fix/juno/cascata-categorias-solicitacao` criada a partir da `main` no commit de base `d16772e1`.
- 2026-12-01 — base de achados da governança (1):

```text
.agents/skills/spec/SKILL.md [AVISO] governanca.skill-pendente pendência: skill 'adr' citada, ainda não existe
```

- 2026-12-01 — antes de começar: `ng test` com 1 falha que já existia (`app.spec.ts` › "should render title") e 1 passando.

- 2026-12-01 — revisão do Juno: o select de prestador não serve para muitos prestadores e o pedido direto deve nascer no perfil do prestador; a tela passa a criar só pedido geral (Q1 A) e o pedido direto vai para o estacionamento, depois da apresentação (Q2 A). CA-04, Objetivo, Fica fora, Decisões e Passos atualizados.
- 2026-12-01 — encerrada: aprovada pelo Juno; governança sem erro novo (1 antigos).

## 5. Fechamento

- **O que foi feito:** a tela de solicitar orçamento guarda categorias e erros em signals; o select de categoria mostra os pais da API e o de subcategoria (`computed` do pai escolhido) só as filhas, desabilitado sem pai; trocar o pai limpa a subcategoria; o envio cria pedido geral com o id da subcategoria; falha ao carregar categorias e erro do envio (com a `message` da API) aparecem na tela. Saíram a lista inventada, o `console.log`, o botão Geral/Direto e o select de prestador.
- **Arquivos alterados:** os 4 previstos (`solicitar-orcamento.component.ts`, `.html`, `.spec.ts` novo e `categoria.model.ts`); o `.scss` não mudou.
- **Decisões tomadas no caminho:** o pai é um control só da tela (`id_categoria_pai`) e o envio lê `getRawValue()`, porque a subcategoria nasce desabilitada. O `erro()` do envio já existia no componente mas não aparecia no template: passou a aparecer acima do botão. O teste não chama `detectChanges()`, só `whenStable()`, para enxergar apenas o que o app zoneless atualiza sozinho. Na revisão, o pedido direto saiu da tela (Q1 A) e foi para o estacionamento (Q2 A); o CA-04 passou a provar que a tela cria só pedido geral. O serviço continua recebendo `tipo: 'geral'` (a API ignora; o serviço não muda).
- **Testes antes de começar:** `ng test`: 1 arquivo falhando (`app.spec.ts` › "should render title", que já falhava) e 1 teste passando.
- **Testes no fim:** `ng test`: 7 testes, 6 passando e a mesma falha antiga do `app.spec.ts`; `solicitar-orcamento.component.spec.ts` com 5/5. Os 5 falham no código antigo. `ng build` ok. Mutação: 6 mutantes, 6 mortos — subcategorias de todos os pais (CA-01), trocar o pai sem limpar (CA-01; sobreviveu na primeira rodada, porque o DOM esconde o valor velho, e o teste passou a conferir que o envio é barrado), enviar o id do pai (CA-02), categorias em campo comum sem signal (CA-01, CA-02, CA-04, CA-05), ignorar a `message` da API (CA-05), voltar a mandar `idPrestadorDireto` (CA-04).
- **Evidência por critério:** CA-01 → teste "deve mostrar os pais da API e as subcategorias do pai escolhido (CA-01)" passando; CA-02 → teste "deve enviar o id da subcategoria e voltar para a home (CA-02)" passando; CA-03 → teste "deve avisar quando as categorias não carregam (CA-03)" passando; CA-04 → teste "deve criar só pedido geral, sem escolha de prestador (CA-04)" passando; CA-05 → teste "deve mostrar a mensagem da API quando o envio falha (CA-05)" passando. Checagem manual no `ng serve`: antes da revisão, a cliente do `seed:demo` criou uma solicitação em Pedreiro pela tela; depois da mudança, a tela carrega os 9 pais e não tem botão Geral/Direto nem select de prestador.
- **Checagens não feitas:** o envio pela tela depois da mudança não foi refeito por mim (a conta de demo foi recriada com a senha do Juno); o envio está provado pelo teste do CA-02 e o Juno está testando na tela.
- **Ficou para depois:** pedido direto pelo perfil do prestador (estacionamento, parece spec); estilos `.tipo-toggle` que ficaram sem uso no `.scss`; `app.spec.ts` que já falhava; o card da home da cliente mostra o id da categoria em vez do nome (estacionamento).
- **Commits entregues:**

```text
fix(solicitacao): Mostra as categorias em cascata ao solicitar orçamento

- guarda categorias e subcategorias em signals, porque o app é
  zoneless e a tela não via o que chegava no subscribe;
- escolhe o pai e depois a subcategoria, que é o id enviado à API;
- cria só pedido geral: o pedido direto vai para o perfil do
  prestador;
- mostra a falha ao carregar categorias e a mensagem da API no envio,
  sem a lista de categorias inventada.

Task: 2026-12-01-cascata-categorias-solicitacao.md
```

Arquivos:
- `web/src/app/features/cliente/solicitar-orcamento/solicitar-orcamento.component.ts`
- `web/src/app/features/cliente/solicitar-orcamento/solicitar-orcamento.component.html`
- `web/src/app/features/cliente/solicitar-orcamento/solicitar-orcamento.component.spec.ts`
- `web/src/app/core/models/categoria.model.ts`

```text
docs(solicitacao): Fecha a task da cascata de categorias

- registra o fechamento com a evidência por critério.

Task: 2026-12-01-cascata-categorias-solicitacao.md
```

Arquivos:
- `.agents/docs/tasks/done/2026-12-01-cascata-categorias-solicitacao.md`
