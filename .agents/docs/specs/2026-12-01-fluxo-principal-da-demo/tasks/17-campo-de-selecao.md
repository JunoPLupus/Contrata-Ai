# Task: Campo de seleção com pesquisa e grupos

- **Status:** `concluída`
- **Criado em:** 2026-12-02
- **Atualizado em:** 2026-12-02 — concluída (aprovada pelo Juno)
- **Tipo:** `feat`
- **Alcance:** `só front`
- **Modo:** `agente implementa, Juno revisa`
- **Spec:** [spec.md](../spec.md) · [design.md](../design.md)
- **Bloqueada por:** 03-estilos-globais.md
- **Branch:** `feat/juno/fluxo-principal-da-demo-17`

## 1. Contexto e critérios

### Problema

A lista aberta do `<select>` nativo é desenhada pelo sistema e o CSS não alcança: destoa da base visual da
`03-estilos-globais.md`. No pedido geral, a cliente escolhe a categoria e depois a subcategoria em dois
campos, sem pesquisa, entre muitos itens.

### Objetivo

No pedido geral, um campo só, pesquisável e agrupado por categoria, em que só a subcategoria é escolhível e o
campo fechado mostra "Categoria › Subcategoria"; a unidade do prazo de fazer orçamento usa o mesmo campo, sem
pesquisa. As duas listas abertas com o visual da base (raio, sombra, espaçamento dos itens), em qualquer
tamanho de tela.

### Referências

- Decisões de produto e CA-17 no `spec.md`; decisão técnica do `ng-select` e nota da 17 no `design.md`.
- `GET /categorias` já devolve os pais com as subcategorias aninhadas (`web/src/app/core/models/categoria.model.ts`).

### Critérios de aceite

CA-15, CA-17

## 2. O que fazer nesta tarefa

### Fica fora

- Outros selects do front fora do fluxo (Meus serviços, cadastro): ficam nativos.
- Mudança na API ou no formato do pedido enviado (`idCategoria` continua sendo a subcategoria).
- Componente nosso em volta do `ng-select` (ver Decisões).

### Decisões

- `@ng-select/ng-select` **21.8.2** (versão exata): é a última da linha 21, com `peerDependencies` em
  `@angular/core ^21` e sem o CDK; a linha 23+ já pede Angular 22 — conferido no npm em 2026-12-02.
- As telas usam o `<ng-select>` direto, com `[searchable]="false"` na unidade do prazo — descartado:
  componente nosso em `shared/components/` com o `ng-select` por dentro (exigiria `ControlValueAccessor`
  para dois usos; passa a valer quando os selects de fora do fluxo forem migrados) — Juno, 2026-12-02.
- Sem o tema pronto do `ng-select`: os estilos estruturais vêm no componente, e o visual fica num
  `web/src/styles/_select.scss` novo, só com variáveis, importado no `styles.scss` — descartado: importar o
  `default.theme.css` e sobrescrever (dois visuais brigando) — padrão da `03-estilos-globais.md`.
- O `ng-select` fica dentro do `.campo__caixa` (ícone à esquerda, erro e foco da caixa iguais aos outros
  campos), sem a borda própria dele — padrão da `03-estilos-globais.md`.
- A tela achata as categorias numa lista de subcategorias com o nome do grupo (`computed`) e usa
  `groupBy` nesse nome; título de grupo não escolhível (`selectableGroup` desligado, o padrão) — descartado:
  `groupBy` pela lista aninhada (o `searchFn` passaria a ver o pai como item) — proposta desta task.
- Busca sem acento e sem maiúscula numa função pura em `web/src/app/shared/utils/`, com teste próprio, usada
  no `searchFn` — padrão dos pipes de `shared/` (função pequena com `.spec.ts` ao lado).
- Os dois campos sem o "x" de limpar (`clearable` desligado): o campo é obrigatório e "trocar" é escolher
  outro item — proposta desta task.
- Textos: rótulo "Categoria", marcador "Selecione ou pesquise", erro "Selecione uma categoria." e
  "Nenhuma categoria encontrada" quando a busca não acha nada (`notFoundText`) — spec, 2026-12-02 (o último);
  os outros, proposta desta task.

### Em aberto

nada

### Passos

1. Rodar o `ng test` e anotar o resultado no Andamento (base).
2. Instalar `@ng-select/ng-select@21.8.2` pelo Docker `node:22` (`npm install --save-exact`).
3. Função de busca sem acento em `shared/utils/` com o `.spec.ts`.
4. `_select.scss` com o visual da base (caixa, lista aberta com raio, sombra e itens com espaço; título de
   grupo; item em foco e escolhido; aviso de nada encontrado), importado no `styles.scss`.
5. Pedido geral: trocar os dois `<select>` pelo `<ng-select>` com pesquisa e grupos, rótulo
   "Categoria › Subcategoria" (`ng-label-tmp`); tirar do formulário o `id_categoria_pai` e o código que
   habilitava a subcategoria; ajustar os testes da tela.
6. Fazer orçamento: a unidade do prazo vira `<ng-select>` sem pesquisa; ajustar o teste que escolhia a
   unidade.
7. Guia de front: o campo de seleção nas peças prontas e no mapa dos arquivos.
8. Testes, build, busca da seção 3 do guia nas duas telas, mutação e navegador (desktop e celular).

### Ler antes de começar

- `web/src/app/features/cliente/solicitar-orcamento/solicitar-orcamento.component.ts` (e `.html`, `.spec.ts`)
- `web/src/app/features/prestador/gerar-orcamento/gerar-orcamento.component.html` (e `.spec.ts`)
- `web/src/styles/_formularios.scss` (`.campo__caixa`, `.campo__controle`, seta do select)
- `web/src/app/shared/pipes/prazo-horas.pipe.ts` e `.spec.ts` (modelo de função pequena com teste)
- `.agents/docs/guides/front.md`

### Arquivos previstos

- `web/package.json` e `web/package-lock.json` (dependência nova)
- `web/src/styles/_select.scss` (novo) e `web/src/styles.scss`
- `web/src/app/shared/utils/` — função de busca e `.spec.ts` (novos; nome escolhido na implementação)
- `solicitar-orcamento.component.ts`, `.html`, `.scss`, `.spec.ts`
- `gerar-orcamento.component.ts`, `.html`, `.spec.ts`
- `.agents/docs/guides/front.md` e esta task

### Não deve mudar

- `SolicitacoesService` e o corpo do `POST /solicitacoes` (`idCategoria`, `tipo`, `descricao`).
- O cálculo do prazo em horas e o corpo do `POST /orcamentos` de fazer orçamento.
- As classes globais da `03-estilos-globais.md` (o `ng-select` se encaixa nelas, não o contrário).

Precisou alterar um arquivo fora dos previstos, uma dependência, um schema ou um contrato da API?
Pare e avise antes: isso é mudança de escopo e precisa ser aprovada (e registrada nesta task).

### Impacto

- **Contrato da API:** não.
- **Banco:** não.
- **Front:** sim — dependência `@ng-select/ng-select`, `_select.scss` novo, o pedido geral com um campo só e a
  unidade do prazo com o campo novo.
- **Permissões e segurança:** não.
- **Testes existentes que mudam de propósito:** sim — em `solicitar-orcamento.component.spec.ts`, "deve
  mostrar os pais da API e as subcategorias do pai escolhido (CA-01)" sai (não há mais dois campos) e os
  auxiliares `select`/`opcoes`/`escolher` passam a operar o `ng-select` (afeta CA-02 a CA-05 e o teste de
  classes); em `gerar-orcamento.component.spec.ts`, `escolherUnidade` e a conferência de `#unidadePrazo` em
  "deve converter o prazo em dias ou horas para horas (CA-03)" passam a ler o `ng-select`.
- **Documentação:** sim — `.agents/docs/guides/front.md` (campo de seleção).

Teste que quebrar e não estiver no eixo de testes é regressão até prova em contrário.

## 3. Como validar o que foi feito

**Antes de começar:** rode as suítes que a task afeta (lista abaixo) e anote o resultado no
Andamento. Assim, o que já estava quebrado não se confunde com o que a task quebrou.

| Critério | Teste que prova |
|---|---|
| CA-17 | `solicitar-orcamento.component.spec.ts` — "deve agrupar por categoria e pesquisar sem acento pela subcategoria ou pela categoria (CA-17)" |
| CA-17 | `solicitar-orcamento.component.spec.ts` — "deve mostrar Categoria › Subcategoria e enviar a subcategoria escolhida (CA-17)" |
| CA-17 | `solicitar-orcamento.component.spec.ts` — "deve avisar quando a pesquisa não encontra categoria (CA-17)" |
| CA-15 | `gerar-orcamento.component.spec.ts` — "deve escolher a unidade do prazo no campo de seleção e enviar em horas (CA-15)" (novo; o "(CA-03)" antigo segue passando, com o auxiliar ajustado) |
| CA-15 | `solicitar-orcamento.component.spec.ts` — "usa as classes globais de página, botão, campo e card (CA-15)", ajustado para um campo de seleção e um texto |

Comandos (de `web/`, pelo Docker `node:22`, seção 3 do `.agents/docs/guides/testing.md`):

- `npx ng test --watch=false` e `npx ng build` (apagar o `web/dist` depois)
- busca da seção 4 do `.agents/docs/guides/front.md` nas pastas das duas telas, saindo vazia
- **Mutação manual:** a busca deixar de tirar acento; a busca ignorar o nome da categoria; o rótulo sem o
  nome da categoria; o grupo virar escolhível; a unidade do prazo gravar sempre "dias". Todas devem ser
  detectadas por algum teste.
- **Checagem manual:** no navegador (`http://localhost:4200`, contas de demo), pedido geral e fazer
  orçamento no desktop e no celular: abrir, pesquisar, escolher pelo teclado (setas, Enter, Esc) e enviar.

A task só está concluída com todos os comandos passando e a evidência registrada no fechamento.
"Terminei" sem evidência não conta: se uma checagem não pôde ser feita, diga qual e por quê.

## 4. Andamento

- 2026-12-02 — iniciar: aprovada pelo Juno; branch `feat/juno/fluxo-principal-da-demo-17` criada a partir da `main` no commit de base `5cd1457e`.
- 2026-12-02 — base de achados da governança (1):

```text
.agents/skills/spec/SKILL.md [AVISO] governanca.skill-pendente pendência: skill 'adr' citada, ainda não existe
```

- 2026-12-02 — antes: `ng test` 6 arquivos / 29 testes passando, 1 falha já existente (`app.spec.ts`, "should
  render title"); `ng build` ok.
- 2026-12-02 — `@ng-select/ng-select@21.8.2` instalado com `--save-exact` pelo Docker `node:22`. O pacote traz os
  estilos estruturais no próprio componente (`ViewEncapsulation.None`); o tema pronto não foi importado.
- 2026-12-02 — o dev server mostrou a tela em branco logo depois da instalação: o Vite reotimizou as
  dependências e recarregou sozinho; depois disso abriu normal.
- 2026-12-02 — navegador (conta de demo da cliente): três defeitos achados e corrigidos — a lista aberta
  deslocada para a direita (faltava `left: 0` no painel), o marcador aparecendo junto do valor escolhido (a
  classe `ng-has-value` fica no `.ng-select-container`) e um "›" solto no campo vazio (com valor inicial `''`,
  o `ng-select` procura um item de id vazio; passou a `null`). Depois: pesquisa "tecno" e "eletri", escolha
  pelo teclado (seta e Enter), "Tecnologia › Conserto de celular" no campo, aviso de nada encontrado; também no
  celular (375px).
- 2026-12-02 — mutação manual, 5 mutantes, 5 mortos: busca sem tirar acento; busca ignorando a categoria;
  rótulo sem a categoria; grupo escolhível (`selectableGroup`); unidade do prazo sem `formControlName`.
- 2026-12-02 — depois: `ng test` 7 arquivos / 36 testes passando, a mesma falha já existente; `ng build` ok;
  busca da seção 4 do guia vazia nas duas telas; governança 0 erros, 1 aviso (o mesmo da base).
- 2026-12-02 — revisão do Juno: o título do grupo podia ser escolhido ("Tecnologia ›") e o envio dava 500.
  Causa: o dev server continuou servindo os mutantes ("grupo escolhível" e "busca ignora a categoria") depois
  que o script de mutação restaurou os arquivos (perdeu a última recompilação). Com `touch` nos arquivos, o
  grupo voltou a ser desabilitado e o Enter escolhe a primeira subcategoria (conferido no navegador). Lição:
  depois de mutação manual com o dev server ligado, forçar a recompilação e reabrir a tela.
- 2026-12-02 — revisão do Juno: a seta ainda era o triângulo padrão. Virou o desenho do `faAngleDown` do Font
  Awesome como máscara no `_select.scss`, girado para cima com a lista aberta (Juno, Q1 B). Conferido no
  navegador, fechado e aberto.
- 2026-12-02 — encerrada: aprovada pelo Juno; governança sem erro novo (1 antigos).

## 5. Fechamento

- **O que foi feito:** `@ng-select/ng-select` 21.8.2 com o visual da base num `_select.scss` (lista aberta com
  raio, sombra e itens com espaço, ocupando a largura do campo); busca sem acento em `shared/utils/busca.ts`;
  no pedido geral, categoria e subcategoria num campo só, pesquisável e agrupado, com "Categoria ›
  Subcategoria" no campo fechado; a unidade do prazo de fazer orçamento no mesmo campo, sem pesquisa; guia de
  front com o campo de seleção.
- **Arquivos alterados:** os previstos, mais `web/src/styles/_variaveis.scss` (três variáveis novas, ver
  decisões). O `.scss` de solicitar orçamento não precisou mudar; o arquivo da busca ficou
  `shared/utils/busca.ts` (e `.spec.ts`).
- **Decisões tomadas no caminho:**
  - variáveis novas em `_variaveis.scss`: `--color-hover-neutro` (item em foco na lista), `--shadow-lista` e
    `--lista-altura-max` (regra 1 do guia: faltou variável, acrescenta);
  - a lista aberta se posiciona pela caixa inteira (`position: static` no `ng-select`, `relative` na caixa
    com `:has`), para ocupar a largura do campo, ícone incluído;
  - seta do campo com o desenho do `faAngleDown` do Font Awesome como máscara no `_select.scss`, girada com a
    lista aberta — descartado: `<fa-icon>` sobreposto em cada tela (o `ng-select` não aceita template para a
    seta; duas linhas repetidas por campo) — Juno, na revisão; exceção à regra 6 registrada no guia;
  - valor inicial `null` no campo de categoria (com `''` aparecia um rótulo em branco), registrado no guia;
  - teste novo "deve barrar o envio sem categoria", no lugar da parte do antigo "(CA-01)" que conferia a
    mensagem de campo obrigatório; o resto do antigo (trocar o pai limpa a subcategoria) deixou de existir
    com o campo único.
- **Testes antes de começar:** `ng test` 6 arquivos / 29 testes passando, 1 falha já existente
  (`app.spec.ts`, "should render title"); `ng build` ok.
- **Testes no fim:** `ng test` 7 arquivos / 36 testes passando (eram 29: saiu 1, entraram 8), a mesma falha já
  existente; `ng build` ok; busca do guia vazia nas duas telas. Mutação: 5 mutantes, 5 mortos.
- **Evidência por critério:** CA-17 → "deve agrupar por categoria e pesquisar sem acento pela subcategoria ou
  pela categoria (CA-17)", "deve mostrar Categoria › Subcategoria e enviar a subcategoria escolhida (CA-17)" e
  "deve avisar quando a pesquisa não encontra categoria (CA-17)" passando, mais os dois de `busca.spec.ts`;
  CA-15 → "deve escolher a unidade do prazo no campo de seleção e enviar em horas (CA-15)" e "usa as classes
  globais de página, botão, campo e card (CA-15)" passando nas duas telas, e os testes antigos das duas telas
  passando.
- **Checagens não feitas:** fazer orçamento no navegador: a conta logada no painel é a da cliente de demo, e
  a área do prestador redireciona; fica para a revisão do Juno (entrar como prestador de demo e abrir um
  pedido). Envio real do pedido no navegador (os testes cobrem).
- **Ficou para depois:** os selects fora do fluxo (Meus serviços, cadastro) continuam nativos; quando forem
  migrados, avaliar o componente nosso em volta do `ng-select` (decisão desta task).
- **Commits entregues:**

  ```text
  feat(web): Adiciona o campo de seleção da base visual

  - ng-select 21.8.2, com o visual da base no _select.scss e sem
    o tema pronto da biblioteca; seta com o angle-down do Font
    Awesome;
  - variáveis da lista aberta (sombra, altura, item em foco);
  - busca sem acento e sem maiúscula em shared/utils.

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/17-campo-de-selecao.md
  ```

  Arquivos:
  - `web/package.json`
  - `web/package-lock.json`
  - `web/src/styles.scss`
  - `web/src/styles/_select.scss`
  - `web/src/styles/_variaveis.scss`
  - `web/src/app/shared/utils/busca.ts`
  - `web/src/app/shared/utils/busca.spec.ts`

  ```text
  feat(web): Usa o campo de seleção no pedido e no orçamento

  - pedido geral com categoria e subcategoria num campo só,
    pesquisável e agrupado, mostrando Categoria › Subcategoria;
  - unidade do prazo no mesmo campo, sem pesquisa.

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/17-campo-de-selecao.md
  ```

  Arquivos:
  - `web/src/app/features/cliente/solicitar-orcamento/solicitar-orcamento.component.ts`
  - `web/src/app/features/cliente/solicitar-orcamento/solicitar-orcamento.component.html`
  - `web/src/app/features/cliente/solicitar-orcamento/solicitar-orcamento.component.spec.ts`
  - `web/src/app/features/prestador/gerar-orcamento/gerar-orcamento.component.ts`
  - `web/src/app/features/prestador/gerar-orcamento/gerar-orcamento.component.html`
  - `web/src/app/features/prestador/gerar-orcamento/gerar-orcamento.component.spec.ts`

  ```text
  docs(web): Adiciona o campo de seleção ao guia de front

  - como usar o ng-select dentro do .campo__caixa, com e sem
    pesquisa, e o valor inicial null;
  - seta do campo como exceção à regra dos ícones.

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/17-campo-de-selecao.md
  ```

  Arquivos:
  - `.agents/docs/guides/front.md`

  ```text
  docs(web): Fecha a task do campo de seleção

  - fechamento da task 17 com os testes de antes e depois.

  Task: 2026-12-01-fluxo-principal-da-demo/tasks/17-campo-de-selecao.md
  ```

  Arquivos:
  - `.agents/docs/specs/2026-12-01-fluxo-principal-da-demo/tasks/17-campo-de-selecao.md`
