# Front: estilos e componentes visuais

Para quem: agente ou pessoa que cria ou mexe numa tela em `web/` (Angular).

O objetivo é que toda tela pareça parte do mesmo sistema. Para isso, os valores visuais (cor, espaçamento,
raio, fonte, sombra) moram num lugar só, e as peças que se repetem (botão, campo, card…) também. A tela só
escreve o que é dela: a grade e a disposição dos blocos.

Inspiração: o modo "Operate" do [impeccable](https://github.com/pbakaus/impeccable) (em app e formulário,
legibilidade e consistência valem mais que expressão) e o "piso" do [hallmark](https://github.com/Nutlope/hallmark)
(tokens, foco visível, movimento reduzido).

## 1. Onde fica cada coisa

| Arquivo (`web/src/styles/`) | Conteúdo |
|---|---|
| `_variaveis.scss` | variáveis CSS (`:root`): cores, raios, espaçamento, tipografia, sombras, foco |
| `_breakpoints.scss` | breakpoints como variáveis **Sass** (`$celular`, `$tablet`) |
| `_base.scss` | reset, elementos nativos e `prefers-reduced-motion` |
| `_pagina.scss` | cabeçalho da página (`.pagina__…`) |
| `_botoes.scss` | `.btn` e variantes |
| `_formularios.scss` | `.formulario`, `.campo` e partes |
| `_select.scss` | visual do campo de seleção (`ng-select`) dentro do `.campo__caixa` |
| `_cards.scss` | `.card` e partes |
| `_etiquetas.scss` | `.etiqueta` (status) |
| `_avisos.scss` | `.aviso` (faixa de informação ou de erro) |
| `_entrada.scss` | telas de entrada (login e cadastro): `.entrada__…` (hero navy e painel do formulário) |

`web/src/styles.scss` **só importa** esses arquivos. Assunto novo (ex.: tabelas) vira um arquivo novo,
importado ali.

Abas, menu suspenso, estado vazio e janela **não** são classes: são componentes standalone em `shared/components/`,
porque têm comportamento (estado, eventos).

## 2. Regras

1. **Nenhuma cor, espaçamento, raio, tamanho de fonte ou sombra escrito à mão** no SCSS da tela: use
   `var(--…)`. Faltou uma variável? Acrescente em `_variaveis.scss`, com nome no padrão dela, e use.
   Unidades: **rem** no que cresce com o texto (espaçamento, fonte, raio, altura de controle), **em** nos
   breakpoints e **px** só em borda e sombra, que ficam borradas se engrossarem. Assim, quem aumenta a fonte
   do navegador vê tudo crescer junto.
2. **Variável Sass só para breakpoint**, porque `var(--…)` não funciona dentro de `@media`:

   ```scss
   @use 'breakpoints' as bp;

   @media (max-width: bp.$celular) { … }
   ```

   O `@use 'breakpoints'` funciona de qualquer pasta por causa do `includePaths` no `angular.json`. Mudou o
   `angular.json`? Reinicie o `ng serve` (o container `contrataai-web-dev`).
3. **Não redefina uma classe global no SCSS da tela.** Precisa de outro visual? Crie uma variante global
   (`.btn--secundario`) e use-a. Ajuste de posição numa tela (margem, `flex`) pode ficar na tela, numa classe
   da própria tela.
4. **Larguras e grades são da tela** (`max-width`, `grid-template-columns`): não são espaçamento, podem ficar
   com valor próprio. O recuo e a largura máxima do conteúdo são do layout (`.conteudo` do `logado-layout`):
   tela nova não põe `padding` em volta da página.
5. **Classes em português, no BEM:** `bloco__elemento--variante` (`.campo__caixa--erro`). Variáveis no padrão
   do `:root` (`--color-…`, `--space-…`, `--font-size-…`).
6. **Ícones são do Font Awesome**, importados um a um no componente (`<fa-icon [icon]="icones.data" />`).
   Herdam a cor e o tamanho do texto ao redor; só o ícone de campo (`.campo__icone`) tem cor própria.
   Exceção: a seta do campo de seleção é o desenho do `faAngleDown` como máscara no `_select.scss`, porque o
   `ng-select` não aceita template para ela.
7. **Piso de acessibilidade:** todo controle tem rótulo (`<label for>` ou `aria-label`), o foco aparece
   (`:focus-visible`, já nas classes globais), mensagens de erro levam `role="alert"`, e nada de card dentro
   de card. Texto tem contraste de pelo menos 4,5:1 com o fundo (meça com a fórmula do WCAG antes de criar
   uma cor): por isso o texto sobre o laranja é `--color-navy`, nunca branco (2,3:1).

## 3. Peças prontas

### Cabeçalho da página

```html
<header class="pagina__cabecalho">
  <button type="button" class="btn btn--voltar" (click)="voltar()"><fa-icon [icon]="icones.voltar" /> Voltar</button>
  <span class="pagina__sobretitulo">NOVO PEDIDO</span>   <!-- opcional -->
  <h1 class="pagina__titulo">Solicite um orçamento</h1>
  <p class="pagina__subtitulo">Descreva o que você precisa.</p>
</header>
```

### Botões

| Classe | Uso |
|---|---|
| `.btn .btn--primario` | ação principal da tela ou do card: laranja com texto navy; desabilitado fica cinza |
| `.btn .btn--secundario` | ação ao lado da principal, branco com borda (ex.: "Cancelar" junto de "Confirmar aceite") |
| `.btn .btn--voltar` | "Voltar", sem fundo, com o ícone `faAngleLeft` |
| `.btn--bloco` | junto de outra variante: largura toda (botão de envio do formulário) |
| `.btn .btn--primario .btn--flutuante` | atalho principal da tela, redondo e fixo no canto (ex.: o "+" de novo pedido em "Meus pedidos"); só ícone, com `aria-label` |

### Formulário

```html
<form class="formulario" [formGroup]="form" (ngSubmit)="enviar()" novalidate>
  <div class="campo">
    <label class="campo__rotulo" for="valor">
      Valor <span class="campo__obrigatorio" aria-hidden="true">*</span>
    </label>
    <div class="campo__caixa" [class.campo__caixa--erro]="invalido">
      <span class="campo__prefixo">R$</span>          <!-- ou <fa-icon class="campo__icone" … /> -->
      <input class="campo__controle" id="valor" formControlName="valor" />
    </div>
    <p class="campo__erro" role="alert">Valor é obrigatório.</p>   <!-- ou <p class="campo__ajuda"> -->
  </div>
  <button type="submit" class="btn btn--primario btn--bloco">Enviar</button>
</form>
```

- `<textarea>` usa o mesmo `.campo__controle`; a caixa dele leva `.campo__caixa--texto-longo`.
- Para escolher de uma lista, use o campo de seleção abaixo, não o `<select>` nativo (a lista aberta dele é
  do sistema e o CSS não alcança).
- Texto ao lado do rótulo ("(opcional)", uma dica): `.campo__dica`.
- Botão dentro da caixa, depois do controle (ex.: o olho de mostrar a senha): `<button type="button" class="campo__acao">`,
  só com o ícone e um `aria-label`. Modelo: o campo de senha de `login.component.html`.

### Campo de seleção

O `<ng-select>` da biblioteca `@ng-select/ng-select`, direto na tela (sem componente nosso em volta), dentro
de um `.campo__caixa`. O visual vem do `_select.scss`; não importe o tema pronto da biblioteca.

```html
<div class="campo__caixa" [class.campo__caixa--erro]="invalido">
  <fa-icon class="campo__icone" [icon]="icones.categoria" />   <!-- opcional -->
  <ng-select labelForId="id_categoria" formControlName="id_categoria"
             [items]="opcoes()" bindValue="id" bindLabel="nome"
             [clearable]="false" placeholder="Selecione ou pesquise"
             notFoundText="Nenhuma categoria encontrada" />
</div>
```

- Sem pesquisa (poucas opções): `[searchable]="false"`. Com grupos: `groupBy` com o nome do grupo em cada
  item (o título do grupo não é escolhível).
- Pesquisa sem acento: `[searchFn]` com o `combinaComBusca` de `shared/utils/busca.ts`.
- Valor inicial `null`, não `''`: com `''`, o campo procura um item de id vazio e mostra um rótulo em branco.
- Sem `<label for>` (ex.: ao lado de outro campo): `ariaLabel="…"`.
- Modelo: o campo de categoria de `solicitar-orcamento.component.html`.

### Layout e menu suspenso

As duas áreas logadas (`/cliente` e `/prestador`) usam o mesmo `LogadoLayoutComponent`, que lê o perfil do
`data: { perfil }` da rota em `app.routes.ts`. Os itens do menu de cada área ficam na constante `AREAS` do
layout; tela nova de uma área entra como rota filha dela, e só vira item do menu se a spec pedir.

O menu suspenso (`shared/components/menu-suspenso/`) é um botão que abre um painel. O conteúdo do botão leva o
atributo `gatilho`; o resto vai para o painel. Ele fecha ao escolher um item, com Esc e com clique fora.

```html
<app-menu-suspenso rotulo="Menu da conta">        <!-- rotulo: nome acessível do botão -->
  <span gatilho>…avatar…</span>
  <div class="menu-suspenso__cabecalho">…texto…</div>   <!-- opcional -->
  <a class="menu-suspenso__item" routerLink="…"><fa-icon [icon]="…" /> Mudar perfil</a>
  <button type="button" class="menu-suspenso__item" (click)="…"><fa-icon [icon]="…" /> Sair</button>
</app-menu-suspenso>
```

### Estado vazio

Lista vazia é o `<app-estado-vazio>` (`shared/components/estado-vazio/`): bloco branco centralizado com ícone
num círculo laranja claro (opcional), título, texto (opcional) e a ação que a tela colocar dentro.

```html
<app-estado-vazio [icone]="icones.vazio" titulo="Nenhum pedido disponível"
                  texto="Nenhuma solicitação disponível nas suas categorias.">
  <a class="btn btn--primario" routerLink="/cliente/solicitar-orcamento">Solicitar orçamento</a>  <!-- opcional -->
</app-estado-vazio>
```

O título é um `<p>` com destaque, não um heading. Modelo: a lista de pedidos de `hub-prestador.component.html`.

### Abas

Lista separada em situações (ex.: "Em aberto" e "Encerrados") é o `<app-abas>` (`shared/components/abas/`):
abas com ícone e rótulo, traço laranja sob a ativa e um painel com o conteúdo que a tela colocar dentro. A
**tela guarda a aba ativa** (`[(ativa)]`) e filtra a lista com um `computed`; o componente só desenha e
avisa a troca. O teclado segue o padrão ARIA de abas: só a ativa entra no Tab, ←/→ trocam de aba (dando a
volta) e Home/End vão à primeira e à última.

```html
<app-abas rotulo="Situação dos pedidos" [abas]="abas" [(ativa)]="aba">   <!-- rotulo: nome acessível -->
  @for (pedido of pedidosDaAba(); track pedido.id) { … }                  <!-- ou o estado vazio da aba -->
</app-abas>
```

```ts
readonly abas: Aba[] = [
  { id: 'em-aberto', rotulo: 'Em aberto', icone: faFolderOpen },
  { id: 'encerrados', rotulo: 'Encerrados', icone: faBoxArchive },
];
readonly aba = signal('em-aberto');
readonly pedidosDaAba = computed(() => /* filtra pela aba() */);
```

Modelo: `features/cliente/home/home.component.ts` ("Meus pedidos").

### Aviso

Faixa de texto que explica ou alerta, fora de um campo: `.aviso` com o tom `--info` (azul) ou `--erro`
(vermelho). O ícone vai antes do texto, que fica num `<span>`. A mensagem de erro leva `role="alert"`.

```html
<p class="aviso aviso--info"><fa-icon [icon]="icones.info" aria-hidden="true" /> <span>Apenas um orçamento…</span></p>
<p class="aviso aviso--erro" role="alert">{{ erro() }}</p>
```

### Janela

Detalhe que abre por cima da tela é o `<app-janela>` (`shared/components/janela/`), sobre o `<dialog>`
nativo: o navegador cuida do foco preso, do Esc e do fundo escuro. Fecha pelo "X", pelo Esc e clicando fora.
A **tela guarda se está aberta** e volta o `aberta` para `false` no `(fechada)`.

```html
<app-janela rotulo="Orçamento de Hidrofix" [aberta]="!!selecionado()" (fechada)="selecionado.set(null)">
  @if (selecionado(); as item) { … }   <!-- rotulo: nome acessível da janela -->
</app-janela>
```

Nos testes, o jsdom não tem o `showModal()` nem o `close()`: chame `simularDialogoNoJsdom()`
(`janela.testing.ts`) no `beforeAll`. Modelo: a janela do orçamento em `features/cliente/pedido/`.

### Valor em reais

O app roda com o locale pt-BR e a moeda BRL (`core/locale.ts`, no `app.config.ts`): o pipe `currency` sem
argumentos dá "R$ 1.800,00". O teste da tela inclui `provideLocalePtBr()` nos providers e troca o espaço
que não quebra (U+00A0), que o Angular põe depois do "R$", por um espaço comum antes de comparar.

### Vitrine

`http://localhost:4200/vitrine` mostra os componentes da base com dados de exemplo, sem login e sem API,
para ver um componente antes de uma tela usá-lo: botões, etiquetas, avisos, cards, janela, abas e estado vazio (o cabeçalho da
página dela é o exemplo do `.pagina__cabecalho`). Só existe em desenvolvimento (`canMatch` com
`isDevMode()` em `app.routes.ts`; no build de produção a URL cai no login). É temporária: quando não servir
mais, apague a rota, a pasta `features/vitrine/`, o teste dela em `app.routes.spec.ts` e esta seção.

### Telas de entrada

Login e cadastro usam o mesmo esqueleto do `_entrada.scss`: hero navy com o logo e uma mensagem no meio da
altura (no celular, só o logo) e o painel branco com título, subtítulo, formulário e o link para a outra
tela. O exemplo da estrutura está no comentário do topo do arquivo; o SCSS de cada tela guarda só o que é
dela (ex.: o seletor de perfil do cadastro). Modelo: `login.component.html`.

### Card e etiqueta

```html
<article class="card card--interativo">          <!-- --interativo: destaque no hover (card clicável ou com ação) -->
  <h2 class="card__titulo">Pedido do cliente</h2>
  <span class="etiqueta etiqueta--info">aberta</span>
  <p class="card__descricao">Instalar chuveiro elétrico no banheiro</p>   <!-- semibold, até 3 linhas -->
  …
</article>
```

Variantes do card, que podem ir juntas do `--interativo`:

| Classe | Uso |
|---|---|
| `.card--destaque-sucesso` | borda verde: o item escolhido da lista (ex.: o orçamento aceito, no topo) |
| `.card--esmaecido` | recua para o fundo o que não vale mais (ex.: o orçamento encerrado); continua clicável. Conteúdo inativo: o WCAG dispensa o contraste mínimo, então não use para o que ainda é ação |

**Card clicável com uma ação dentro** (ex.: o orçamento, que abre os detalhes e tem "Aceitar orçamento"): um
botão não pode ficar dentro de outro, então o card é um `<article class="card card--interativo">` com
`position: relative`, um botão vazio com `aria-label` cobrindo o card inteiro (`position: absolute; inset: 0`)
e a ação com `position: relative; z-index: 1`, por cima dele. Modelo: o card do orçamento em
`features/cliente/pedido/`.

Tons da etiqueta, pelo significado do status (o mesmo em todas as telas): `--info` (aberto, em azul),
`--sucesso` (aceito, concluído, em verde), `--erro` (cancelado, em vermelho) e `--neutra` (o que não é
status, ex.: o perfil no menu da conta).

O rótulo e o tom da etiqueta de status moram no modelo, num mapa só, usado por todas as telas:
`STATUS_SOLICITACAO` (`solicitacao.model.ts`) e `ESTADO_ORCAMENTO` (`orcamento.model.ts`).

Azul-índigo (`--color-indigo`) só no que marca "onde estou": título da página, aba ativa, item ativo do menu
e o nome do logo.

## 4. Como conferir

Depois de mexer numa tela, a busca abaixo (da raiz do projeto, trocando a pasta) deve sair vazia:

```bash
rtk grep -rnE "#[0-9a-fA-F]{3,6}\b|rgba?\(|(padding|margin|gap|radius|font-size|box-shadow|border)[^;]*[0-9](px|rem|em)" web/src/app/features/<area>/<tela> --include="*.scss"
```

Nos testes da tela (`HttpTestingController`, sem `detectChanges()` manual), um teste confere que a tela usa
as classes globais (ex.: o botão de envio tem `btn btn--primario btn--bloco`), com o nome terminando no
critério da spec. Modelo: `hub-prestador.component.spec.ts`, "usa as classes globais de página, botão, card e
etiqueta".

Por fim, abra a tela no navegador (`http://localhost:4200`, contas de demo) no tamanho de desktop e de
celular.
