# Task: Campo de seleção com pesquisa e grupos

- **Status:** `aberta`
- **Criado em:** 2026-12-02
- **Atualizado em:** 2026-12-02 — criação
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
