# Commits: como escrever a mensagem

Modelo e regras da mensagem de commit. O agente não commita: ele entrega o texto pronto (num bloco
de código, para colar) e a lista de arquivos de cada commit (AGENTS.md, "Regras de trabalho").
Base: Conventional Commits 1.0.0, regra 50/72 (Chris Beams), adaptada ao que o histórico já pratica,
e o commits.md do doe-palmas.

```
tipo(escopo): Descrição no presente, com a primeira letra maiúscula

- o que mudou e, quando não for óbvio, por quê;
- item que passa de 72 caracteres continua na linha de baixo, com
  2 espaços de recuo;
- último item termina com ponto.

BREAKING CHANGE: <o que quebra e o que quem usa (front) precisa mudar>
Task: <identificador da task>
```

## Título

- **Formato:** `tipo(escopo): Descrição`, em português do Brasil e sem ponto final.
- **Tom:** verbo no presente, na 3ª pessoa: `Adiciona`, `Ajusta`, `Corrige`, `Remove`, `Renomeia`,
  `Registra`.
- **Tamanho:** meta de **72 caracteres**. Se passar disso, o commit provavelmente faz coisa demais, ou
  um detalhe do título deveria ir para o corpo.
- **Tipos:** `feat` (comportamento novo), `fix` (correção), `refactor` (muda a estrutura sem mudar o
  comportamento), `test` (só testes), `docs` (só documentação), `chore` (manutenção: dependências,
  configuração).
- **Escopo:** o agregado ou a área afetada, como nos commits que já existem: `orcamento`, `avaliacao`,
  `servico`, `cliente`, `prestador`, `auth`, `layout`, `web` e `agents`. Se a mudança atravessa tudo,
  o escopo fica de fora: `chore: …`.
  - **Spec e task** de uma mudança na API ou no front levam o escopo do domínio, mesmo morando em
    `.agents/docs/`: `docs(orcamento): Adiciona spec de …`. Assim o `git log` do domínio mostra a spec
    junto do código.
  - **`agents`** fica para o material geral dos agentes, que não é de um domínio só: `AGENTS.md`,
    skills, guias, modelos e scripts de `.agents/`.

## Corpo

- Vem depois de uma linha em branco e é obrigatório, mesmo que tenha um item só.
- É uma lista com `- `, e cada item termina em `;`. O último item termina em `.`.
- Cada item diz **o que mudou** e, quando não for óbvio, **por quê**. O motivo pode ficar no mesmo item.
- Quebre as linhas em **72 caracteres**. A continuação de um item leva 2 espaços de recuo. O
  `git log` no terminal não quebra linha sozinho.
- Cada parte tem um papel:
  - o **título** diz o quê;
  - o **corpo** traz o detalhe e o porquê que não couberam no título;
  - a **task** guarda o contexto completo.

  O corpo não repete a task: o rodapé `Task:` já aponta para ela.

## Rodapé

Fica depois de uma linha em branco, no formato `Token: valor`. Quando um valor ocupa mais de uma
linha, a continuação leva 2 espaços de recuo.

- **`BREAKING CHANGE:`** é obrigatório quando o commit quebra o contrato da API, ou seja, quando
  alguma linha da coluna "Compatível?" do `design.md` diz `quebra`. Diga o que quebra e o que quem
  usa (o front) precisa mudar. Nesse caso o título também leva `!` antes dos dois-pontos:
  `refactor(orcamento)!: …`.
- **`Task:`** só entra quando o commit pertence a uma task que existe em arquivo. O agente nunca
  inventa uma. O identificador não leva a pasta que muda quando a task é encerrada (`done/`):
  - task avulsa: só o nome do arquivo, como em `Task: 2026-11-13-skill-spec.md`;
  - task de spec: a pasta da spec mais o arquivo, como em
    `Task: 2026-11-20-notificacoes/tasks/01-modelo.md`, porque `01-modelo.md` se repete entre specs.
- O rodapé não leva trailer de coautoria de IA (`Co-Authored-By: …`).

## Um commit por tipo dentro da task

Esta seção é uma recomendação, não uma ordem obrigatória. Ela será reavaliada quando existir a skill
de divisão de commits.

- Quando couber, separe um commit por tipo, nesta ordem: `feat` → `fix` → `refactor` → `test` →
  `docs`.
- O teste de uma regra nova ou corrigida vai **no mesmo commit** do `feat` ou do `fix`. Toda mudança
  de comportamento vem com teste, e um commit sem o teste dele deixa o histórico sem cobertura
  naquele ponto.
- Um commit `test` separado serve para mudanças só de teste: reforço de cobertura, teste que dava
  falso positivo ou ajuste depois de uma mutação manual.
- Se um mesmo arquivo tiver mudanças de commits diferentes, avise. Quem commita vai precisar do
  staging area da IDE.

## Texto do merge

O PR de uma task entra na `main` com squash, e a mensagem do squash é o **texto do merge**. O agente o
entrega depois que o Juno commita e a conferência dos commits (`check_commits.py`, skill `task`) sai sem
diferença, ou com cada diferença aceita pelo Juno. Com diferença pendente, o texto não sai.

```
tipo(escopo): Descrição do commit principal (#NN)

## Resumo

O que a task entrega, em uma ou duas frases.

## Problema

O que estava errado ou faltando antes dela.

## Mudanças

- o que mudou, um item por peça;
- último item termina com ponto.

## Testes

- Unitários: N suítes / N testes ✅ (eram N)
- Mutação manual: N mutantes, N mortos

## Fica para depois

- o que ficou de fora e para onde foi (ou "nenhum").

Task: <identificador da task>
```

- **Título:** o do commit principal da branch (o primeiro na ordem `feat` → `fix` → `refactor` → `test` →
  `docs`), seguido de ` (#NN)` com o número do PR. Número ainda desconhecido: fica `#NN`, para o Juno
  trocar ao fazer o merge.
- **Corpo:** as cinco seções, nesta ordem. "Mudanças" e "Fica para depois" são listas no formato do corpo
  do commit; "Testes" traz os números **da execução** (suítes, testes e "eram N" quando mudou), a
  mutação manual e as checagens extras que a task registrou no fechamento (modo leve, checagem manual).
  Descreva o que foi de fato commitado: uma diferença da conferência aceita pelo Juno entra como ficou.
- **Quebra em 72 colunas**, como no corpo do commit.
- **Rodapé:** `Task:` com o mesmo identificador dos commits (sem `done/`), sem `Co-Authored-By`.

Exemplo (o squash de `9d59084a` reescrito neste formato):

```
fix(orcamento): Recusa aceite de orçamento de solicitação não aberta (#58)

## Resumo

O aceite de orçamento passa a exigir a solicitação com status
`aberta`, conferido antes de qualquer escrita.

## Problema

Cancelar a solicitação não encerra os orçamentos pendentes. Aceitar
um deles gravava o orçamento como `aceito` e os outros como
`encerrado`, e só depois falhava na transição
`cancelada → encerrada`: 422 para o cliente, estado parcial no banco
e nenhum contrato.

## Mudanças

- Solicitacao.estaAberta() (ponto único da regra);
- AceitarOrcamentoUseCase: dono → solicitação aberta → orçamento
  pendente → escritas; quem não é dono continua recebendo 403, sem
  descobrir o status da solicitação;
- Swagger (dois exemplos de 422) e Rotas.md (quem aceita é o cliente
  dono).

## Testes

- Unitários: 80 suítes / 438 testes ✅ (eram 435)
- Integração: 9 suítes / 105 testes ✅
- Mutação manual: 6 mutantes, 6 mortos

## Fica para depois

- Cancelar a solicitação encerrar os orçamentos pendentes
  (estacionamento).

Task: 2026-11-18-aceite-exige-solicitacao-aberta.md
```

## Exemplos

Task avulsa (reescrita de `25963f77` neste formato):

```
fix(agents): Corrige leitura de tokens no aggregate_benchmark

- o script só lia o total_tokens do timing.json quando o grading.json
  não tinha o campo timing; nos outros casos, mostrava ~1k tokens;
- o benchmark da skill spec volta a mostrar ~90k tokens, e a comparação
  de custo com e sem a skill fica útil de novo.

Task: 2026-11-13-skill-spec.md
```

Task de spec com quebra de contrato (ilustrativo, baseado na renomeação de `280cf44f`):

```
refactor(orcamento)!: Renomeia valor para valorEstimado

- valor vira valorEstimado (valor_estimado no JSON), em simetria com o
  prazo_estimado_horas: os dois são estimativas do prestador;
- Swagger e api/docs/Rotas.md acompanham o nome novo.

BREAKING CHANGE: o cadastro, a edição e a leitura de /orcamentos trocam
  o campo valor por valor_estimado; o front precisa enviar e ler o novo.
Task: 2026-11-20-remodelagem-orcamento/tasks/02-renomeacoes.md
```

Sem task (reescrita de `af1b6804` neste formato):

```
chore(web): Aumenta o limite de CSS por componente no angular.json

- o anyComponentStyle passa de 4kB/8kB para 100kb/200kb (aviso/erro),
  porque o build de produção falhava no deploy do Vercel.
```
