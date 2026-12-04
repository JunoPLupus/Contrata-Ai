import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';

import { SolicitarOrcamentoComponent } from './solicitar-orcamento.component';

// Resposta de GET /categorias: pais com as subcategorias aninhadas.
const CATEGORIAS = [
  { id: 'pai-reformas', nome: 'Reformas e construção', subcategorias: [
    { id: 'sub-pedreiro', nome: 'Pedreiro' },
    { id: 'sub-pintura', nome: 'Pintura' },
  ] },
  { id: 'pai-pets', nome: 'Pets', subcategorias: [
    { id: 'sub-banho', nome: 'Banho e tosa' },
  ] },
];

// Sem detectChanges manual: o teste só vê o que o app zoneless agenda sozinho (signals),
// para pegar estado gravado em campo comum dentro de subscribe.
describe('SolicitarOrcamentoComponent', () => {
  let fixture: ComponentFixture<SolicitarOrcamentoComponent>;
  let http: HttpTestingController;
  let router: Router;
  let tela: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SolicitarOrcamentoComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(SolicitarOrcamentoComponent);
    tela = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  // Campo de categoria (ng-select): abre com mousedown, pesquisa pelo <input> dele e escolhe clicando no item.
  const campoCategoria = () => tela.querySelector<HTMLElement>('ng-select')!;
  const textoDoCampo = () => campoCategoria().querySelector('.ng-value')?.textContent!.trim() ?? '';

  // Títulos de grupo aparecem com "# " na frente, para o teste ver o agrupamento. O aviso de nada
  // encontrado também é um .ng-option (desabilitado) e fica de fora.
  const itensDaLista = () =>
    Array.from(tela.querySelectorAll('.ng-dropdown-panel .ng-optgroup, .ng-dropdown-panel .ng-option:not(.ng-option-disabled)'))
      .map(el => (el.classList.contains('ng-optgroup') ? '# ' : '') + el.textContent!.trim());

  async function abrirCategorias() {
    campoCategoria().querySelector('.ng-select-container')!
      .dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    await fixture.whenStable();
  }

  async function pesquisar(termo: string) {
    const input = campoCategoria().querySelector('input')!;
    input.value = termo;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function escolherCategoria(nome: string) {
    await abrirCategorias();
    const item = Array.from(tela.querySelectorAll<HTMLElement>('.ng-dropdown-panel .ng-option'))
      .find(el => el.textContent!.trim() === nome)!;
    item.click();
    await fixture.whenStable();
  }

  async function digitar(id: string, texto: string) {
    const el = tela.querySelector<HTMLTextAreaElement>(`#${id}`)!;
    el.value = texto;
    el.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function responderCategorias() {
    http.expectOne(r => r.url.endsWith('/categorias')).flush(CATEGORIAS);
    await fixture.whenStable();
  }

  async function preencherValido() {
    await responderCategorias();
    await escolherCategoria('Pedreiro');
    await digitar('descricao', 'Preciso levantar um muro de 6 metros.');
  }

  async function enviar() {
    tela.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await fixture.whenStable();
  }

  it('deve agrupar por categoria e pesquisar sem acento pela subcategoria ou pela categoria (CA-17)', async () => {
    await responderCategorias();
    await abrirCategorias();
    expect(itensDaLista()).toEqual([
      '# Reformas e construção', 'Pedreiro', 'Pintura',
      '# Pets', 'Banho e tosa',
    ]);

    await pesquisar('PINTURA');
    expect(itensDaLista()).toEqual(['# Reformas e construção', 'Pintura']);

    await pesquisar('construcao');   // nome da categoria, sem acento: mostra o grupo inteiro
    expect(itensDaLista()).toEqual(['# Reformas e construção', 'Pedreiro', 'Pintura']);
  });

  it('deve mostrar Categoria › Subcategoria e enviar a subcategoria escolhida (CA-17)', async () => {
    await responderCategorias();
    await escolherCategoria('Banho e tosa');
    expect(textoDoCampo()).toBe('Pets › Banho e tosa');

    // O título do grupo não é escolhível: clicar nele não muda a escolha.
    await abrirCategorias();
    tela.querySelector<HTMLElement>('.ng-dropdown-panel .ng-optgroup')!.click();
    await fixture.whenStable();
    expect(textoDoCampo()).toBe('Pets › Banho e tosa');

    await digitar('descricao', 'Dar banho no cachorro grande.');
    await enviar();
    const req = http.expectOne(r => r.method === 'POST' && r.url.endsWith('/solicitacoes'));
    expect(req.request.body).toEqual(expect.objectContaining({ idCategoria: 'sub-banho' }));
    req.flush({ id: 'nova' });
    await fixture.whenStable();
  });

  it('deve avisar quando a pesquisa não encontra categoria (CA-17)', async () => {
    await responderCategorias();
    await abrirCategorias();
    await pesquisar('encanador');

    expect(itensDaLista()).toEqual([]);
    expect(tela.querySelector('.ng-dropdown-panel')!.textContent).toContain('Nenhuma categoria encontrada');
  });

  it('deve barrar o envio sem categoria', async () => {
    await responderCategorias();
    await digitar('descricao', 'Preciso levantar um muro de 6 metros.');
    await enviar();

    http.expectNone(r => r.method === 'POST');
    expect(tela.textContent).toContain('Selecione uma categoria.');
  });

  it('deve enviar o id da subcategoria e voltar para a home (CA-02)', async () => {
    await preencherValido();
    await enviar();

    const req = http.expectOne(r => r.method === 'POST' && r.url.endsWith('/solicitacoes'));
    expect(req.request.body).toEqual(expect.objectContaining({
      idCategoria: 'sub-pedreiro',
      descricao: 'Preciso levantar um muro de 6 metros.',
    }));
    req.flush({ id: 'nova' });
    await fixture.whenStable();
    expect(router.navigate).toHaveBeenCalledWith(['/cliente/home']);
  });

  it('deve avisar quando as categorias não carregam (CA-03)', async () => {
    http.expectOne(r => r.url.endsWith('/categorias')).flush(null, { status: 500, statusText: 'Erro' });
    await fixture.whenStable();

    expect(tela.textContent).toContain('Não foi possível carregar as categorias.');
    await abrirCategorias();
    expect(itensDaLista()).toEqual([]);
  });

  it('deve criar só pedido geral, sem escolha de prestador (CA-04)', async () => {
    await responderCategorias();
    expect(tela.querySelector('.tipo-toggle')).toBeNull();
    expect(tela.querySelector('#id_prestador_direto')).toBeNull();

    await escolherCategoria('Pedreiro');
    await digitar('descricao', 'Preciso levantar um muro de 6 metros.');
    await enviar();

    // http.verify() no afterEach garante que nenhuma busca de prestadores foi feita.
    const req = http.expectOne(r => r.method === 'POST' && r.url.endsWith('/solicitacoes'));
    expect(req.request.body).not.toHaveProperty('idPrestadorDireto');
    req.flush({ id: 'nova' });
    await fixture.whenStable();
  });

  it('deve mostrar a mensagem da API quando o envio falha (CA-05)', async () => {
    await preencherValido();
    await enviar();
    http.expectOne(r => r.method === 'POST').flush(
      { message: 'Escolha uma subcategoria: as categorias principais só agrupam outras.' },
      { status: 422, statusText: 'Unprocessable Entity' },
    );
    await fixture.whenStable();
    expect(tela.textContent).toContain('Escolha uma subcategoria: as categorias principais só agrupam outras.');

    await enviar();
    http.expectOne(r => r.method === 'POST').flush(null, { status: 500, statusText: 'Erro' });
    await fixture.whenStable();
    expect(tela.textContent).toContain('Erro ao enviar solicitação. Tente novamente.');
  });

  // Ícones do Font Awesome viram <svg data-icon="nome">; emoji não pode sobrar na tela.
  const icones = () => Array.from(tela.querySelectorAll('fa-icon svg')).map(s => s.getAttribute('data-icon'));
  const temEmoji = () => /\p{Extended_Pictographic}/u.test(tela.textContent ?? '');

  it('usa os ícones do Font Awesome, sem emoji (CA-15)', async () => {
    await responderCategorias();

    expect(icones()).toEqual(expect.arrayContaining(['angle-left', 'tag', 'paper-plane']));
    expect(temEmoji()).toBe(false);
  });

  // Classes globais de src/styles/: as telas não redefinem botão, campo e card no próprio SCSS.
  it('usa as classes globais de página, botão, campo e card (CA-15)', async () => {
    await responderCategorias();

    expect(tela.querySelector('h1')!.classList).toContain('pagina__titulo');
    expect(tela.querySelector('.btn.btn--voltar')).not.toBeNull();
    expect(tela.querySelector('button[type="submit"]')!.className).toBe('btn btn--primario btn--bloco');
    expect(tela.querySelector('.card form.formulario')).not.toBeNull();
    expect(tela.querySelectorAll('.campo')).toHaveLength(2);
    expect(tela.querySelectorAll('.campo__caixa ng-select')).toHaveLength(1);
    expect(tela.querySelectorAll('.campo__caixa .campo__controle')).toHaveLength(1);
  });
});
