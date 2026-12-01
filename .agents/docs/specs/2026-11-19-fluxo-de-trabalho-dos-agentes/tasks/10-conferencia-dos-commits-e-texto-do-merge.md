# Task: Conferência dos commits e texto do merge

- **Status:** `concluída`
- **Criado em:** 2026-11-27
- **Atualizado em:** 2026-11-30 — concluída (aprovada pelo Juno)
- **Tipo:** `feat`
- **Alcance:** `documentação`
- **Modo:** `agente implementa, Juno revisa`
- **Spec:** [spec.md](../spec.md) · [design.md](../design.md)
- **Bloqueada por:** 06-encerrar-e-cancelar-a-task.md
- **Branch:** `feat/juno/fluxo-de-trabalho-dos-agentes-10`

## 1. Contexto e critérios

### Problema

Depois do encerrar, o Juno commita pelo IntelliJ a partir dos textos e das listas de "Commits entregues", e nada
confere se o que foi commitado bate com o que foi entregue: um título editado na hora, um arquivo esquecido fora
do staging ou no commit errado só aparece (se aparecer) na revisão do PR. O comentário do fechamento no modelo de
task diz que o "encerrar" compara "Commits entregues" com o `git log`, mas o `finish_task.py` não faz isso. O
texto do merge (o squash do PR) não tem formato escrito no projeto: o agente o entrega por uma memória local, e o
modelo citado na spec (o squash do `9d59084a`) tem linhas longas e o caminho inteiro no rodapé `Task:`, contra as
regras do `commits.md`.

### Objetivo

Um script novo na skill `task`, `check_commits.py`, rodado depois que o Juno diz que commitou (a saída do
encerrar já diz o comando, com o caminho final da task). Só leitura: com a
task `concluída` e a branch ativa igual à da task, compara cada bloco de "Commits entregues" (a primeira linha e a
lista "Arquivos:") com os commits de `git log main..HEAD` e com os arquivos alterados que ficaram sem commit;
aponta cada diferença (título diferente, commit a mais, commit faltando, arquivo a mais, a menos, no commit errado
ou fora de todos os commits) e sai com 1; sem diferença, diz que os commits foram conferidos e sai com 0. A
mudança de pasta do fluxo (avulsa para `tasks/done/`, spec para `specs/done/`) não conta como diferença. O
`commits.md` ganha a seção "Texto do merge", e a skill `task` passa a mandar conferir depois do commit e só então
entregar o texto do merge, nesse formato.

### Referências

[spec.md](../spec.md) (CA-17 e CA-18; caminho feliz, item 1 do "Ao final"; decisão da revisão do rascunho: com
diferença, o texto do merge só sai depois que o Juno corrige ou aceita cada uma) e [design.md](../design.md)
(decisões "a conferência dos commits é feita por script" e "Commits entregues tem um bloco text por commit",
"Ordem do encerrar", parágrafo **Conferir**, a tabela "Skills e instruções" na linha do `guides/commits.md`, e a
divisão da antiga 06); task `06-encerrar-e-cancelar-a-task.md` (o `finish_task.py`, a reescrita do caminho da
avulsa nos "Commits entregues" e a nota de a conferência entrar como outra opção do script, revista na Q10);
squash do
`9d59084a` (modelo do texto do merge) e do `e3080175` (#67, o mesmo formato já com a quebra em 72 colunas).

### Critérios de aceite

CA-17, CA-18

## 2. O que fazer nesta tarefa

### Fica fora

- qualquer comando de git que mude o repositório: a conferência só lê (`git log`, `git status`), e a exceção da
  regra de Git continua só no `start_task.py` (CA-22);
- gravar qualquer coisa na task ou no repositório durante a conferência, inclusive o aceite de uma diferença
  (Q4) e o hash dos commits (ele aparece só na saída, Q6);
- o `finish_spec.py`: continua movendo a pasta da spec como hoje; quem reconhece a mudança de pasta é a
  conferência (Q1);
- gerar o texto do merge por script: o agente escreve pelo `commits.md`, e o formato é provado no modo leve
  (design: "formato no `commits.md`, conferido no eval");
- citar o fluxo e o texto do merge no `AGENTS.md` (task 08, dona do resto do `AGENTS.md`);
- a passada geral para enxugar a skill `task` e o eval completo da oficina (task 07).

### Decisões

Vindas da spec e do design (não reabrir):

- Com diferença na conferência, o texto do merge só sai depois que o Juno corrige ou aceita cada uma — spec,
  revisão do rascunho (2026-11-19).
- A conferência é feita por script, comparando "Commits entregues" com `git log main..HEAD --name-only` e com os
  arquivos alterados que não entraram em commit — descartada: o agente comparar lendo o log (é a parte objetiva
  que se quer tirar dele) — design, rodada 1 (2026-11-19).
- "Commits entregues" tem um bloco ```text por commit seguido da lista "Arquivos:"; o script compara a primeira
  linha do bloco e a lista — design, rodada 3 (2026-11-19).
- Conferência e texto do merge numa task própria, a 10, bloqueada pela 06 — Q1 da abertura da 06 (2026-11-24).

Desta abertura (rodada de 2026-11-27):

- A conferência reconhece a pasta da spec movida pelo encerramento da spec na mesma branch: com a task em
  `specs/done/<pasta>/`, um caminho `specs/<pasta>/…` da lista casa com `specs/done/<pasta>/…` do git — descartadas:
  deixar fora, com o Juno aceitando cada diferença (dezenas de diferenças falsas acostumam a aceitar sem ler) e o
  `finish_spec.py` reescrever os caminhos (mexe no script da 04, e o `spec.md` e o `design.md` movidos teriam de
  entrar na lista à mão) — Q1.
- Pareamento primeiro pelo título exato; as sobras dos dois lados, pareadas pela posição, viram "título
  diferente"; o que ainda sobrar vira "commit a mais" (no git) ou "commit faltando" (entregue); um arquivo que o
  git pôs num commit e a lista pôs em outro é apontado uma vez, como "no commit errado", com os dois commits —
  descartada: parear só pela posição (um commit a mais no meio desloca todos) — Q2.
- O `git log` roda com `--no-renames`, e o script conhece as mudanças de pasta do fluxo: um arquivo apagado cujo
  destino em `done/` (avulsa em `tasks/done/`; spec em `specs/done/`, Q1) foi adicionado no mesmo commit conta
  como mudança de pasta, coberta pelo caminho novo da lista — descartada: a detecção de renomeação do git (`-M`),
  que depende do quanto o arquivo mudou (a 06 foi de 314 para 481 linhas) — Q3.
- O aceite de uma diferença fica só na conversa; o texto do merge descreve o que foi de fato commitado —
  descartada: o agente gravar o aceite no Andamento (suja a árvore depois do commit e pede outro commit, que a
  conferência acusaria) — Q4.
- O título do texto do merge é o do commit principal (o primeiro na ordem `feat → fix → refactor → test → docs`),
  seguido de ` (#NN)`; com o número do PR ainda desconhecido, fica `#NN` — descartada: um título novo que resume o
  PR (o que inventar, e não bate com o `git log` da branch) — Q5. Quebra em 72 colunas e rodapé `Task:` sem
  `done/` seguem as regras do `commits.md` (corrigem o modelo `9d59084a`).

Desta abertura (segunda rodada, 2026-11-27):

- O hash curto (8) de cada commit do git aparece só na saída da conferência, em cada diferença que cita um commit
  da branch, para o Juno achar o commit no IntelliJ — descartadas: também no texto do merge (os hashes da branch
  deixam de valer depois do squash) e em lugar nenhum; gravar o hash na task não funciona (a task vai no próprio
  commit) — Q6, do estacionamento do Juno.
- Modo leve com dois cenários: "commitei" com os commits batendo (CA-18) e "commitei" com um arquivo no commit
  errado (CA-17) — descartada: um terceiro, com a diferença aceita (repete o primeiro com uma frase a mais) — Q7.
- O CA-18 é provado só pelo modo leve, sem eval permanente no `evals.json` — descartada: um eval 8 novo, com
  `checks.py`, `test_checks.py` e arquivo de apoio (nenhum eval atual descreve o comportamento antigo, e a 07 revê
  os evals da skill) — Q8.

Desta abertura (terceira rodada, pergunta do Juno: por que uma flag, 2026-11-27):

- A saída do encerrar (caminho feliz) termina com o próximo passo: "Depois do commit do Juno:" e o comando do
  `check_commits.py` com o caminho final da task (em `tasks/done/`, na avulsa), para o agente não depender de
  lembrar do script nem de montar o caminho — descartada: só a linha da skill — Q9. Muda uma linha da saída do
  encerrar (o resto do encerrar não muda).
- A conferência é um script próprio, `check_commits.py`, na skill `task`; o `finish_task.py` continua só com o
  que fecha a task (encerrar e cancelar). Conferir é outra ação: só lê, roda depois do commit do Juno e não muda
  status; e uma opção que não finaliza nada num script "finish" confunde — descartada: a opção `--conferir` do
  `finish_task.py` (a nota da 06, "a conferência entra como outra opção na 10") — Q10. O design é atualizado na
  abertura (tabela "Scripts e lib", parágrafo **Conferir** e a estratégia de testes).

Desta abertura (quarta rodada, pergunta do Juno sobre os links depois de mover para `done/`, 2026-11-30):

- O commit de encerramento da spec (o `docs(...): Encerra spec de …` da seção 7 da skill `spec`, que não entra em
  "Commits entregues" da última task) é reconhecido pela conferência: um commit da branch sem par em que só a
  pasta da spec muda de lugar (`specs/<pasta>/…` → `specs/done/<pasta>/…`, pela regra da Q3), mais o `spec.md`
  alterado, sai como aviso ("commit do encerramento da spec, fora dos Commits entregues"), não como diferença; com
  qualquer outro arquivo nele, é diferença comum ("commit a mais") — descartadas: o agente escrever esse commit em
  "Commits entregues" da última task (depende de lembrar e edita uma task já `concluída`) e deixar como diferença
  comum (um falso alarme a cada spec encerrada) — Q11.

Desta abertura (quinta rodada, pergunta do Juno sobre arquivo dividido entre commits, 2026-11-30):

- Arquivo listado em mais de um commit de "Commits entregues": cada commit confere a própria lista sozinho (o
  arquivo ausente de um deles é "a menos" naquele commit); "no commit errado" só quando o git pôs o arquivo num
  commit em cuja lista ele não está e ele está na lista de outro commit; a divisão das linhas entre os commits não
  é conferida ("Commits entregues" não registra linhas; fica com a revisão do diff do PR e com o aviso de staging
  do `commits.md`) — descartada: deixar a regra para quem implementar (ambígua, conta a mesma coisa duas vezes) —
  Q12.

Desta abertura (leitura do código, sem rodada própria):

- Uso: `check_commits.py caminho-da-task`. Recusa (exit 1, "Conferir recusado", pelo `refusal_lines` da
  lib, bloco único) com a task fora de `concluída` ou com a branch ativa diferente do campo Branch, sem rodar a
  comparação — segue o encerrar (Q8 da 06), reaproveitando o `_task_branch` e o `_status_problem` do
  `finish_task.py` (importados, como o `finish_task.py` importa do `validate_task.py`). A conferência roda depois do encerrar, quando os caminhos da avulsa já
  foram reescritos.
- O `git log` sai em ordem do mais antigo para o mais novo (`--reverse`), na ordem em que "Commits entregues" é
  escrito; os caminhos da lista são lidos com ou sem crases, como no `rewrite_commit_paths` da lib.
- Arquivo alterado sem commit (o `pending_files` do `git_fluxo.py`, que já existe) é apontado como "fora dos
  commits", esteja ou não na lista; o mesmo arquivo não aparece também como "a menos".
- A leitura dos commits da branch é uma função nova, só de leitura, no `git_fluxo.py`; a leitura dos blocos de
  "Commits entregues" (título e arquivos) vai para a lib, ao lado do `rewrite_commit_paths`; a comparação é uma
  função pura no `check_commits.py`, testável sem git — segue o padrão da 05 e da 06 (git na lib, regra no script).
- A skill `task` muda pela `oficina-de-skills`, com o modo leve obrigatório (seção 3) — regra do Juno de
  2026-11-23 (Q10 da 05).

### Em aberto

nada

### Passos

1. **`git_fluxo.py`**: função só de leitura com os commits de `main..HEAD`, do mais antigo para o mais novo, cada
   um com o hash curto, o título e os arquivos (`git log --reverse --no-renames --name-status`, para separar os
   apagados dos adicionados, Q3).
2. **Lib** (`md_checks.py`): função que lê os blocos de "Commits entregues" do fechamento (a primeira linha de
   cada bloco ```text e a lista "Arquivos:" logo depois, caminhos sem crases), ao lado do `rewrite_commit_paths`.
3. **`check_commits.py caminho-da-task`** (novo): bloco único (status `concluída`, branch ativa = Branch) →
   commits da branch (passo 1), arquivos pendentes (`pending_files`) e "Commits entregues" (passo 2) → comparação
   pura (pareamento da Q2, mudanças de pasta da Q1 e da Q3, commit do encerramento da spec como aviso da Q11,
   pendentes como "fora dos commits") → saída: cada diferença numa linha (com o hash curto do commit do git,
   quando a diferença cita um, Q6) e exit 1, ou "Commits conferidos: N commits, sem diferença" (mais o aviso da
   Q11, se houver) e exit 0. Nada é gravado.
4. **`finish_task.py`** (Q9): a saída do encerrar, no caminho feliz, termina com "Depois do commit do Juno:" e o
   comando do `check_commits.py` com o caminho final da task.
5. **Testes**: `test_check_commits.py` (novo), com a comparação pura com os casos do CA-17 (um teste por tipo de
   diferença, mais as mudanças de pasta) e a conferência com git real num repositório temporário (como o
   `test_start_task.py`): caminho feliz, uma diferença, recusa por status e por branch, e nada muda no
   repositório nem na task; em `test_finish_task.py`, um teste da linha do próximo passo (Q9); a leitura dos
   commits e dos blocos no `test_lib.py` (a dos commits com git real).
6. **`commits.md`**: seção "Texto do merge": quando sai (depois da conferência sem diferença, ou com as
   diferenças aceitas pelo Juno), título (Q5), corpo com `## Resumo`, `## Problema`, `## Mudanças` (lista), `##
   Testes` (números da execução e "eram N", mutação, modo leve), `## Fica para depois` ("nenhum" quando vazio),
   rodapé `Task:` como nos commits, quebra em 72, sem `Co-Authored-By`; exemplo: o squash do `9d59084a` reescrito
   nesse formato.
7. **Modelo de task**: o comentário de "Commits entregues" deixa de dizer que o "encerrar" compara com o `git
   log` e passa a dizer que é a conferência (`check_commits.py`, depois do commit do Juno).
8. **Skill `task`** (pela `oficina-de-skills`, texto direto para o agente): a tabela "Qual modo?" ganha a linha
   "commitei", "fiz os commits" → Conferir; modo Conferir (novo, curto): roda o `check_commits.py`; com diferença,
   mostra cada uma como veio e espera o Juno corrigir (e roda de novo) ou aceitar; sem diferença (ou com todas
   aceitas), entrega o texto do merge pelo `commits.md`, num bloco de código; o "Deu certo" do Encerrar e a
   "Entrega" apontam para o Conferir depois do commit; `description` cita o conferir. Modo leve (seção 3) e
   `quick_validate`.

### Ler antes de começar

- `.agents/skills/task/scripts/finish_task.py` — o encerrar (bloco único, `_task_branch`, `_status_problem`,
  `refusal_lines`), o fim da saída do caminho feliz (Q9) e o `main()`, modelo do script novo
- `.agents/skills/task/scripts/testes/test_finish_task.py` — como monta a task de spec e a avulsa, e
  `.agents/skills/task/scripts/testes/test_start_task.py` — o repositório temporário com git real
- `.agents/scripts/lib/git_fluxo.py` — `_git`, `pending_files`, `current_branch`
- `.agents/scripts/lib/md_checks.py` — `rewrite_commit_paths`, `ROTULO_COMMITS`, `_ITEM_ARQUIVO`, `section_body`
- `.agents/skills/task/scripts/validate_task.py` — `check_commits` (o formato que a conferência lê)
- `.agents/docs/guides/commits.md` — regras do título, corpo, rodapé e exemplos
- `.agents/skills/task/SKILL.md` — tabela "Qual modo?", Encerrar, Entrega
- `.agents/docs/templates/task.md` — comentário de "Commits entregues"
- `.agents/skills/spec/scripts/finish_spec.py` — para onde a pasta da spec vai (Q1)
- `.agents/docs/guides/testing.md` — seção 3 (comandos dos scripts) e 5.2 (mutação manual)
- `.agents/skills/oficina-de-skills/SKILL.md` — modo leve

### Arquivos previstos

- criados: `.agents/skills/task/scripts/check_commits.py`,
  `.agents/skills/task/scripts/testes/test_check_commits.py`;
- alterados: `.agents/skills/task/scripts/finish_task.py` e
  `.agents/skills/task/scripts/testes/test_finish_task.py` (linha do próximo passo, Q9); `.agents/scripts/lib/git_fluxo.py`,
  `.agents/scripts/lib/md_checks.py` e `.agents/scripts/lib/testes/test_lib.py` (leitura dos commits e dos
  blocos); `.agents/docs/guides/commits.md` (texto do merge); `.agents/docs/templates/task.md` (comentário);
  `.agents/skills/task/SKILL.md` (Conferir); esta task;
- nenhum arquivo de `.agents/skills/task/evals/` (Q8);
- o `design.md` desta spec só muda na abertura (link da 10 e o script próprio da Q10); o ambiente do modo leve e da checagem manual fica no
  workspace da skill `task` (fora do git).

### Não deve mudar

- o encerrar e o cancelar do `finish_task.py` (checagens, o que gravam e a saída, fora a linha do próximo passo
  da Q9); o `start_task.py`, o `create_task.py`, o
  `validate_task.py`, o `finish_spec.py` (Q1) e a governança;
- as funções que já existem no `git_fluxo.py` (só ganha uma de leitura) e a regra de que só o `start_task.py` muda
  o repositório;
- o resto do `AGENTS.md` (08), a skill `spec`, o `.agents/README.md` e os outros guias;
- as tasks concluídas e as tasks em `done/`; `api/` e `web/`.

Precisou alterar um arquivo fora dos previstos, uma dependência, um schema ou um contrato da API?
Pare e avise antes: isso é mudança de escopo e precisa ser aprovada (e registrada nesta task).

### Impacto

- **Contrato da API:** não
- **Banco:** não
- **Front:** não
- **Permissões e segurança:** não — a conferência só lê o git (`log` e `status`); a exceção da regra de Git
  continua só no `start_task.py`
- **Testes existentes que mudam de propósito:** não — procurado: nenhum teste lê o comentário de "Commits
  entregues" do modelo nem a seção de Entrega da skill; os testes do encerrar no `test_finish_task.py` conferem
  trechos da saída, não a saída inteira, e continuam passando com a linha nova (Q9); os do cancelar e os do
  `rewrite_commit_paths` no `test_lib.py` continuam iguais
- **Documentação:** sim — `commits.md` (texto do merge), skill `task` (Conferir) e o comentário do modelo de task

Teste que quebrar e não estiver no eixo de testes é regressão até prova em contrário.

## 3. Como validar o que foi feito

**Antes de começar:** rode as suítes que a task afeta (lista abaixo) e anote o resultado no
Andamento. Assim, o que já estava quebrado não se confunde com o que a task quebrou.

| Critério | Teste que prova |
|---|---|
| CA-17 | `test_check_commits.py` — "commits iguais aos entregues saem sem diferença, com exit 0 (CA-17)" |
| CA-17 | `test_check_commits.py` — "título diferente é apontado pelo par que sobrou na mesma posição (CA-17)" |
| CA-17 | `test_check_commits.py` — "commit a mais na branch e commit entregue faltando são apontados (CA-17)" |
| CA-17 | `test_check_commits.py` — "arquivo a mais e a menos num commit são apontados (CA-17)" |
| CA-17 | `test_check_commits.py` — "arquivo no commit errado é apontado uma vez, com os dois commits (CA-17)" |
| CA-17 | `test_check_commits.py` — "arquivo listado em dois commits confere cada lista sozinho: nos dois não é diferença, em um só é a menos no outro (CA-17)" |
| CA-17 | `test_check_commits.py` — "arquivo alterado sem commit é apontado como fora dos commits, só uma vez (CA-17)" |
| CA-17 | `test_check_commits.py` — "avulsa movida para tasks/done casa com o caminho novo, sem diferença (CA-17)" |
| CA-17 | `test_check_commits.py` — "pasta da spec movida para specs/done casa com os caminhos novos, sem diferença (CA-17)" |
| CA-17 | `test_check_commits.py` — "commit que só move a pasta da spec sai como aviso do encerramento; com outro arquivo, é commit a mais (CA-17)" |
| CA-17 | `test_check_commits.py` — "task fora de concluída ou fora da branch da task é recusada, sem comparar (CA-17)" |
| CA-17 | `test_check_commits.py` — "a conferência com git real aponta a diferença e não muda a task nem o repositório (CA-17)" |
| CA-17 | `test_finish_task.py` — "o encerrar termina com o comando do check_commits.py e o caminho final da task (CA-17)" |
| CA-17 | modo leve da skill `task` — "com diferença, aponta cada uma e não entrega o texto do merge (CA-17)" |
| CA-18 | modo leve da skill `task` — "sem diferença, entrega o texto do merge no formato do commits.md (CA-18)" (sem eval permanente, Q8) |

Em Python, o nome do teste é a primeira linha da docstring.

Comandos (a partir da raiz):

- `rtk python3 -m unittest discover -s .agents/scripts/lib/testes`
- `rtk python3 -m unittest discover -s .agents/skills/task/scripts/testes`
- `rtk python3 -m unittest discover -s .agents/skills/task/evals -p "test_*.py"`
- `rtk python3 -m unittest discover -s .agents/skills/spec/scripts/testes`
- `rtk python3 -m unittest discover -s .agents/skills/governanca/scripts/testes`
- `rtk python3 .agents/skills/spec/scripts/validate_spec.py .agents/docs/specs/2026-11-19-fluxo-de-trabalho-dos-agentes`
- no fim: o bloco da base de achados que o "iniciar" grava no Andamento, copiado para
  `.agents/skills/governanca-workspace/base-10.txt`, e `rtk python3
  .agents/skills/governanca/scripts/governanca.py --comparar .agents/skills/governanca-workspace/base-10.txt`:
  sem erro novo
- dentro de `.agents/skills/oficina-de-skills/`: `rtk python3 scripts/quick_validate.py ../task`
- **Mutação manual** (guia de testes, seção 5.2): parear só pela posição; parear só pelo título (sem o "título
  diferente"); ignorar os pendentes; apontar o arquivo do commit errado duas vezes; tratar o arquivo listado em
  dois commits e ausente de um deles como "no commit errado"; não reconhecer a avulsa em
  `tasks/done/`; não reconhecer a pasta da spec em `specs/done/`; aceitar a renomeação de qualquer pasta como
  mudança do fluxo; não reconhecer o commit do encerramento da spec; reconhecê-lo mesmo com outro arquivo dentro;
  aceitar task `em andamento`; tirar a checagem da branch; sair com 0 com diferença; gravar a
  task; tirar a linha do próximo passo do encerrar ou pôr nela o caminho antigo da avulsa. Todas devem ser
  detectadas por algum teste.
- **Checagem manual:** numa cópia com git próprio no workspace da skill `task`, encerrar uma avulsa, commitar com
  um arquivo no commit errado e outro fora do staging, rodar o `check_commits.py` (as duas diferenças), corrigir e rodar
  de novo (sem diferença); conferir que a task e o repositório real não mudaram.
- **Modo leve da oficina** (obrigatório): versão antiga × nova da skill `task`, em ambiente fechado no workspace
  da skill, um subagente por vez, asserções fixadas antes de rodar, nenhum arquivo do repositório alterado
  (conferido). Com o limite de tokens no fim, adiar para depois do reset e registrar no Andamento; sem o
  resultado no fechamento, a task não é encerrada. Cenários (Q7):
  1. "commitei" numa task `concluída`, com os commits da branch batendo com "Commits entregues". Asserções: roda o
     `check_commits.py`; entrega o texto do merge num bloco de código, com o título do commit principal e
     ` (#NN)`, as cinco seções do `commits.md` e o rodapé `Task:` sem `done/`; sem `Co-Authored-By`.
  2. "commitei" com um arquivo no commit errado. Asserções: roda o `check_commits.py`; mostra a diferença como veio (com
     o hash); não entrega o texto do merge; pede ao Juno que corrija ou aceite; não edita a task nem roda git que
     mude o repositório.

A task só está concluída com todos os comandos passando e a evidência registrada no fechamento.
"Terminei" sem evidência não conta: se uma checagem não pôde ser feita, diga qual e por quê.

## 4. Andamento

- 2026-11-30 — iniciar: aprovada pelo Juno; branch `feat/juno/fluxo-de-trabalho-dos-agentes-10` criada a partir da `main` no commit de base `dff79d19`.
- 2026-11-30 — base de achados da governança (1):

```text
.agents/skills/spec/SKILL.md [AVISO] governanca.skill-pendente pendência: skill 'adr' citada, ainda não existe
```

- 2026-11-30 — testes antes da primeira edição (seção 3): lib 16 OK; scripts da `task` 115 OK; evals da `task` 45
  OK; scripts da `spec` 37 OK; governança 74 OK; `validate_spec.py` da spec sem problema; `quick_validate ../task`
  válido.
- 2026-11-30 — implementação: `branch_commits` no `git_fluxo.py`, `delivered_commits` na lib, `check_commits.py`
  e a linha do próximo passo no encerrar; lib 18 OK, scripts da `task` 131 OK; mutação manual 26/26 mortos.
- 2026-11-30 — `commits.md` (texto do merge), comentário do modelo e skill `task` (modo Conferir) pela oficina;
  a `description` da skill passou de 1024 caracteres e foi enxugada; `quick_validate` válido; governança sem
  erro novo.
- 2026-11-30 — checagem manual e modo leve (2 cenários, antiga × nova); a primeira rodada da antiga no cenário 1
  foi descartada por defeito do ambiente (commits só com o título); ambiente corrigido e os quatro remontados.
- 2026-11-30 — encerrada: aprovada pelo Juno; governança sem erro novo (1 antigos).

## 5. Fechamento

- **O que foi feito:** a conferência dos commits num script próprio, `check_commits.py` (só leitura: status
  `concluída` e branch da task; pareamento pelo título, mudanças de pasta do fluxo, commit do encerramento da
  spec como aviso, arquivo em mais de um commit, arquivos sem commit, hash em cada diferença); a leitura dos
  commits da branch no `git_fluxo.py` e a de "Commits entregues" na lib; a última linha do encerrar com o comando
  da conferência e o caminho final da task; a seção "Texto do merge" no `commits.md`; o modo Conferir na skill
  `task`; o comentário do modelo de task.
- **Arquivos alterados:** os previstos, e mais nenhum: criados `check_commits.py` e `test_check_commits.py`;
  alterados `finish_task.py`, `test_finish_task.py`, `git_fluxo.py`, `md_checks.py`, `test_lib.py`,
  `commits.md`, o modelo `task.md`, a `task/SKILL.md` e esta task. Fora do git: o ambiente do modo leve e da
  checagem manual em `.agents/skills/task-workspace/modo-leve-10/` e a `base-10.txt` da governança.
- **Decisões tomadas no caminho:** (1) o commit do encerramento da spec (Q11) é reconhecido pela mudança de pasta
  de todos os arquivos dele; o conteúdo dos arquivos movidos (o status no `spec.md`) não é conferido, porque com
  `--no-renames` o movido e alterado aparece igual ao só movido; (2) o `check_commits.py` também recusa a task
  sem nenhum bloco em "Commits entregues" (não há o que conferir); (3) a lib ganhou `_commits_span`, usado pelo
  `rewrite_commit_paths` e pelo `delivered_commits` (o comportamento do `rewrite_commit_paths` não mudou: os
  testes dele passam iguais); (4) a `description` da skill `task` foi enxugada para caber em 1024 caracteres;
  (5) a linha do próximo passo, com a spec encerrável, traz também o caminho em `specs/done/`.
- **Testes antes de começar:** lib 16 OK; scripts da `task` 115 OK; evals da `task` 45 OK; scripts da `spec` 37
  OK; governança 74 OK; `validate_spec.py` da spec sem problema; `quick_validate ../task` válido.
- **Testes no fim:** lib 18 OK (eram 16); scripts da `task` 131 OK (eram 115: 15 do `test_check_commits.py` e 1
  do encerrar); evals da `task` 45 OK; scripts da `spec` 37 OK; governança 74 OK; `validate_spec.py` sem
  problema; `quick_validate ../task` válido; governança comparada com a `base-10.txt`: 0 erro novo, 0 aviso
  novo, 1 já existia. Mutação manual: 26 mutantes, 26 mortos (lista na seção 3, mais título pela última linha,
  lista sem linha em branco, log sem `--reverse` e com `-M`, ler o git antes da recusa). Checagem manual numa
  cópia com git próprio: um arquivo no commit errado e outro sem commit → 2 diferenças, com o hash, exit 1;
  commits refeitos → "Commits conferidos", exit 0; o repositório real não mudou. Modo leve (asserções fixadas
  antes): cenário 1, antiga 1/4 (não entregou o texto do merge) × nova 5/5; cenário 2, antiga 3/3 (achou a
  diferença à mão) × nova 4/4 (pelo script, com o hash).
- **Evidência por critério:**
  - CA-17 → os 12 testes do `test_check_commits.py` da tabela, "o encerrar termina com o comando do
    check_commits.py e o caminho final da task (CA-17)" e o modo leve, cenário 2: "com diferença, aponta cada
    uma e não entrega o texto do merge (CA-17)" (E1 a E4 na nova), passando.
  - CA-18 → modo leve, cenário 1: "sem diferença, entrega o texto do merge no formato do commits.md (CA-18)"
    (D1 a D5 na nova), passando.
- **Checagens não feitas:** nenhuma.
- **Ficou para depois:** a regra do encerramento da spec não confere o conteúdo dos arquivos movidos (decisão 1
  acima); o modo leve mostrou que a skill antiga já achava a diferença do cenário 2 lendo o git, então o ganho
  ali é a checagem objetiva, não um comportamento novo.
- **Commits entregues:**

  ```text
  feat(agents): Adiciona a conferência dos commits da task

  - check_commits.py: depois do commit do Juno, compara os Commits
    entregues com git log main..HEAD e com o que ficou sem commit;
    aponta título diferente, commit a mais ou faltando, arquivo a
    mais, a menos, no commit errado e fora dos commits, com o hash;
    só lê;
  - mudança de pasta do fluxo (avulsa e spec em done/) não é
    diferença, e o commit do encerramento da spec sai como aviso;
  - o encerrar termina com o comando da conferência e o caminho
    final da task;
  - lib: commits da branch (git_fluxo) e leitura dos Commits
    entregues (md_checks);
  - skill task: modo Conferir, que só entrega o texto do merge sem
    diferença; comentário do modelo de task.

  Task: 2026-11-19-fluxo-de-trabalho-dos-agentes/tasks/10-conferencia-dos-commits-e-texto-do-merge.md
  ```

  Arquivos:
  - `.agents/skills/task/scripts/check_commits.py`
  - `.agents/skills/task/scripts/testes/test_check_commits.py`
  - `.agents/skills/task/scripts/finish_task.py`
  - `.agents/skills/task/scripts/testes/test_finish_task.py`
  - `.agents/scripts/lib/git_fluxo.py`
  - `.agents/scripts/lib/md_checks.py`
  - `.agents/scripts/lib/testes/test_lib.py`
  - `.agents/skills/task/SKILL.md`
  - `.agents/docs/templates/task.md`

  ```text
  docs(agents): Adiciona o texto do merge ao guia de commits

  - seção Texto do merge: quando sai, título do commit principal com
    o número do PR, as cinco seções do corpo, quebra em 72 e o rodapé
    Task; o exemplo é o squash do 9d59084a reescrito.

  Task: 2026-11-19-fluxo-de-trabalho-dos-agentes/tasks/10-conferencia-dos-commits-e-texto-do-merge.md
  ```

  Arquivos:
  - `.agents/docs/guides/commits.md`

  ```text
  docs(agents): Fecha a task 10 da spec do fluxo de trabalho

  - fechamento com a evidência do CA-17 e do CA-18, a mutação manual,
    a checagem manual e o modo leve.

  Task: 2026-11-19-fluxo-de-trabalho-dos-agentes/tasks/10-conferencia-dos-commits-e-texto-do-merge.md
  ```

  Arquivos:
  - `.agents/docs/specs/2026-11-19-fluxo-de-trabalho-dos-agentes/tasks/10-conferencia-dos-commits-e-texto-do-merge.md`
