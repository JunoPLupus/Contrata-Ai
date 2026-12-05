import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';

import { PedidoComponent } from './pedido.component';
import { provideLocalePtBr } from '../../../core/locale';
import { simularDialogoNoJsdom } from '../../../shared/components/janela/janela.testing';

const pedido = (status = 'aberta', idCategoria = 'sub-muros') => ({
  id: 'p1', idCliente: 'eu', idCategoria, tipo: 'geral', status,
  descricao: 'Levantar um muro de 10 metros no fundo do quintal.\nO material já está comprado.',
  dataSolicitacao: '2026-12-04T12:00:00.000Z',
});

const orcamento = (
  id: string, nomePrestador: string | undefined, status: string, dataCriacao: string,
  valorEstimado = 1800, prazoEstimadoHoras = 72, descricao: string | null = 'Inclui cimento, areia e blocos.',
) => ({
  id, idSolicitacao: 'p1', idPrestador: `prest-${id}`, valorEstimado, prazoEstimadoHoras, descricao, status,
  dataCriacao: `${dataCriacao}T12:00:00.000Z`, nomePrestador,
});

const categorias = [
  { _id: 'c-eletricista', nome: 'Eletricista', subcategorias: [{ id: 'sub-chuveiro', nome: 'Chuveiro' }] },
  { _id: 'c-pedreiro', nome: 'Pedreiro', subcategorias: [{ id: 'sub-muros', nome: 'Muros e paredes' }] },
];

// O Angular põe um espaço que não quebra (U+00A0) depois do "R$"; o teste compara com o espaço comum.
const texto = (el: Element | null) => (el?.textContent ?? '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();

// Sem detectChanges manual: o teste só vê o que o app zoneless agenda sozinho (signals).
describe('PedidoComponent (tela do pedido)', () => {
  let fixture: ComponentFixture<PedidoComponent>;
  let http: HttpTestingController;
  let router: Router;
  let tela: HTMLElement;

  beforeAll(() => simularDialogoNoJsdom());

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PedidoComponent],
      providers: [
        provideHttpClient(), provideHttpClientTesting(), provideRouter([]), provideLocalePtBr(),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: 'p1' }) } } },
      ],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(PedidoComponent);
    tela = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  async function responder(
    dadosPedido: object, orcs: object[], cats: object[] | 'falha' = categorias,
  ) {
    http.expectOne(r => r.method === 'GET' && r.url.endsWith('/solicitacoes/p1')).flush(dadosPedido);
    http.expectOne(r => r.method === 'GET' && r.url.endsWith('/solicitacoes/p1/orcamentos')).flush(orcs);
    const reqCategorias = http.expectOne(r => r.method === 'GET' && r.url.endsWith('/categorias'));
    if (cats === 'falha') reqCategorias.flush(null, { status: 500, statusText: 'Erro' });
    else reqCategorias.flush(cats);
    await fixture.whenStable();
  }

  const cards = () => Array.from(tela.querySelectorAll<HTMLButtonElement>('button.orcamento'));
  const nomes = () => cards().map(c => texto(c.querySelector('.orcamento__nome')));
  const etiquetaDe = (card: Element) => card.querySelector('.orcamento__identificacao .etiqueta')!;
  const janela = () => tela.querySelector<HTMLDialogElement>('dialog')!;

  async function abrirJanela(card: HTMLButtonElement) {
    card.click();
    await fixture.whenStable();
  }

  it('deve mostrar o pedido com a descrição completa, a categoria, o status e a data (CA-03)', async () => {
    await responder(pedido(), []);

    expect(texto(tela.querySelector('.pagina__sobretitulo'))).toBe('Meu pedido');
    expect(texto(tela.querySelector('h1'))).toBe('Detalhes do pedido');
    const status = tela.querySelector('.pedido__titulo .etiqueta')!;
    expect(texto(status)).toBe('Aberto');
    expect(status.classList).toContain('etiqueta--info');
    expect(texto(tela.querySelector('.pedido__categoria'))).toBe('Pedreiro › Muros e paredes');
    expect(texto(tela.querySelector('.pedido__data'))).toBe('04/12/26');
    expect(tela.querySelector('.pedido__descricao')!.textContent).toBe(
      'Levantar um muro de 10 metros no fundo do quintal.\nO material já está comprado.',
    );
  });

  it('deve mostrar cada orçamento disponível com o nome do prestador, o valor e o prazo (CA-03)', async () => {
    await responder(pedido(), [orcamento('o1', 'Hidrofix Soluções', 'pendente', '2026-12-04', 1800, 72)]);

    const [card] = cards();
    expect(texto(card.querySelector('.orcamento__inicial'))).toBe('H');
    expect(texto(etiquetaDe(card))).toBe('Disponível');
    expect(etiquetaDe(card).classList).toContain('etiqueta--info');
    expect(texto(card.querySelector('.orcamento__nome'))).toBe('Hidrofix Soluções');
    expect(texto(card.querySelector('.orcamento__resumo'))).toBe('Inclui cimento, areia e blocos.');
    expect(texto(card.querySelector('.orcamento__prazo'))).toBe('3 dias');
    expect(texto(card.querySelector('.orcamento__valor'))).toBe('R$ 1.800,00');
  });

  it('deve abrir a janela do orçamento com a descrição completa e a data de envio (CA-03)', async () => {
    const descricao = 'Inclui cimento, areia e blocos. Acabamento com reboco dos dois lados e limpeza no fim.';
    await responder(pedido(), [orcamento('o1', 'Hidrofix Soluções', 'pendente', '2026-12-03', 280, 24, descricao)]);
    expect(janela().open).toBe(false);

    await abrirJanela(cards()[0]);

    expect(janela().open).toBe(true);
    expect(janela().getAttribute('aria-label')).toBe('Orçamento de Hidrofix Soluções');
    expect(texto(janela().querySelector('.orcamento__nome'))).toBe('Hidrofix Soluções');
    expect(texto(janela().querySelector('.etiqueta'))).toBe('Disponível');
    expect(texto(janela().querySelector('.orcamento__prazo'))).toBe('1 dia');
    expect(texto(janela().querySelector('.orcamento__valor'))).toBe('R$ 280,00');
    expect(texto(janela().querySelector('.orcamento-janela__descricao'))).toBe(descricao);
    expect(texto(janela().querySelector('.orcamento-janela__envio'))).toBe('Enviado em 03/12/26');
  });

  it('fecha a janela pelo "X" e deixa abrir outro orçamento', async () => {
    await responder(pedido(), [
      orcamento('o1', 'Hidrofix Soluções', 'pendente', '2026-12-03'),
      orcamento('o2', 'AquaTech Reparos', 'pendente', '2026-12-04'),
    ]);

    await abrirJanela(cards()[0]);
    janela().querySelector<HTMLButtonElement>('.janela__fechar')!.click();
    await fixture.whenStable();
    expect(janela().open).toBe(false);
    expect(janela().querySelector('.orcamento__nome')).toBeNull();

    await abrirJanela(cards()[1]);
    expect(janela().open).toBe(true);
    expect(texto(janela().querySelector('.orcamento__nome'))).toBe('AquaTech Reparos');
  });

  it('mostra na janela o aviso de orçamento sem descrição', async () => {
    await responder(pedido(), [orcamento('o1', 'Hidrofix Soluções', 'pendente', '2026-12-03', 280, 24, null)]);

    expect(cards()[0].querySelector('.orcamento__resumo')).toBeNull();
    await abrirJanela(cards()[0]);
    expect(texto(janela().querySelector('.orcamento-janela__descricao'))).toBe('O prestador não escreveu uma descrição.');
  });

  it('deve avisar que ainda não chegou nenhum orçamento (CA-04)', async () => {
    await responder(pedido(), []);

    expect(cards()).toHaveLength(0);
    const vazio = tela.querySelector('app-estado-vazio')!;
    expect(texto(vazio.querySelector('.estado-vazio__titulo'))).toBe('Nenhum orçamento ainda');
    expect(texto(vazio.querySelector('.estado-vazio__texto'))).toBe(
      'Assim que um prestador enviar um orçamento, ele aparece aqui.',
    );
  });

  it('deve destacar o orçamento aceito no topo e marcar os outros como encerrados (CA-18)', async () => {
    await responder(pedido('encerrada'), [
      orcamento('o1', 'AquaTech Reparos', 'encerrado', '2026-12-02'),
      orcamento('o2', 'Hidrofix Soluções', 'aceito', '2026-12-03'),
      orcamento('o3', 'Muro Forte', 'encerrado', '2026-12-04'),
    ]);

    expect(texto(tela.querySelector('.pedido__titulo .etiqueta'))).toBe('Orçamento aceito');
    expect(nomes()).toEqual(['Hidrofix Soluções', 'AquaTech Reparos', 'Muro Forte']);

    const [aceito, ...encerrados] = cards();
    expect(texto(etiquetaDe(aceito))).toBe('Aceito');
    expect(etiquetaDe(aceito).classList).toContain('etiqueta--sucesso');
    expect(aceito.classList).toContain('card--destaque-sucesso');
    expect(aceito.classList).not.toContain('card--esmaecido');
    expect(aceito.querySelector('.orcamento__inicial')!.classList).toContain('orcamento__inicial--sucesso');
    for (const card of encerrados) {
      expect(texto(etiquetaDe(card))).toBe('Encerrado');
      expect(etiquetaDe(card).classList).toContain('etiqueta--neutra');
      expect(card.classList).toContain('card--esmaecido');
      expect(card.classList).not.toContain('card--destaque-sucesso');
    }
  });

  it('deve mostrar os orçamentos recebidos do pedido cancelado como encerrados (CA-18)', async () => {
    await responder(pedido('cancelada'), [
      orcamento('o1', 'Hidrofix Soluções', 'encerrado', '2026-12-02'),
      orcamento('o2', 'AquaTech Reparos', 'encerrado', '2026-12-03'),
    ]);

    const status = tela.querySelector('.pedido__titulo .etiqueta')!;
    expect(texto(status)).toBe('Cancelado');
    expect(status.classList).toContain('etiqueta--erro');
    expect(nomes()).toEqual(['Hidrofix Soluções', 'AquaTech Reparos']);
    expect(cards().map(c => texto(etiquetaDe(c)))).toEqual(['Encerrado', 'Encerrado']);
    expect(cards().every(c => c.classList.contains('card--esmaecido'))).toBe(true);
  });

  it('não deve oferecer aceite em nenhum orçamento do pedido encerrado (CA-18)', async () => {
    await responder(pedido('encerrada'), [
      orcamento('o1', 'Hidrofix Soluções', 'aceito', '2026-12-02'),
      orcamento('o2', 'AquaTech Reparos', 'encerrado', '2026-12-03'),
    ]);

    const aceitar = (raiz: Element) =>
      Array.from(raiz.querySelectorAll('button, a')).filter(b => /aceitar/i.test(b.textContent ?? ''));
    expect(aceitar(tela)).toHaveLength(0);

    for (const card of cards()) {
      await abrirJanela(card);
      expect(aceitar(janela())).toHaveLength(0);
      janela().close();
      await fixture.whenStable();
    }
  });

  it('ordena os orçamentos por ordem de chegada, com o aceito sempre no topo', async () => {
    await responder(pedido(), [
      orcamento('o-novo', 'Muro Forte', 'pendente', '2026-12-05', 100),
      orcamento('o-antigo', 'AquaTech Reparos', 'pendente', '2026-12-01', 9000),
      orcamento('o-meio', 'Hidrofix Soluções', 'pendente', '2026-12-03', 500),
    ]);

    expect(nomes()).toEqual(['AquaTech Reparos', 'Hidrofix Soluções', 'Muro Forte']);
  });

  it('mostra "Prestador" e a inicial "P" quando a API não traz o nome', async () => {
    await responder(pedido(), [orcamento('o1', undefined, 'pendente', '2026-12-03')]);

    expect(nomes()).toEqual(['Prestador']);
    expect(texto(cards()[0].querySelector('.orcamento__inicial'))).toBe('P');
  });

  it('mostra o pedido sem a categoria quando ela não é achada ou a lista falha', async () => {
    await responder(pedido('aberta', 'sub-que-nao-existe'), []);
    expect(tela.querySelector('.pedido__categoria')).toBeNull();
    expect(texto(tela.querySelector('.pedido__data'))).toBe('04/12/26');
  });

  it('volta para a aba de Meus pedidos em que o pedido aparece', async () => {
    const voltar = () => tela.querySelector<HTMLButtonElement>('.btn--voltar')!.click();

    await responder(pedido('aberta'), []);
    voltar();
    expect(router.navigate).toHaveBeenLastCalledWith(['/cliente/home'], { queryParams: { aba: 'em-aberto' } });

    for (const status of ['encerrada', 'cancelada']) {
      fixture.componentInstance.carregar();
      await responder(pedido(status), []);
      voltar();
      expect(router.navigate).toHaveBeenLastCalledWith(['/cliente/home'], { queryParams: { aba: 'encerrados' } });
    }
  });

  it('mostra o pedido quando só a lista de categorias falha', async () => {
    await responder(pedido(), [], 'falha');

    expect(tela.querySelector('[role="alert"]')).toBeNull();
    expect(tela.querySelector('.pedido__categoria')).toBeNull();
    expect(tela.querySelector('.pedido__descricao')).not.toBeNull();
  });

  it('avisa quando o pedido não carrega (inexistente ou de outra cliente) e tenta de novo', async () => {
    // As outras duas respondem antes: com o forkJoin, a falha de uma cancelaria as que ainda estão abertas.
    http.expectOne(r => r.url.endsWith('/solicitacoes/p1/orcamentos')).flush([]);
    http.expectOne(r => r.url.endsWith('/categorias')).flush(categorias);
    http.expectOne(r => r.url.endsWith('/solicitacoes/p1')).flush(null, { status: 403, statusText: 'Proibido' });
    await fixture.whenStable();

    expect(texto(tela.querySelector('[role="alert"]'))).toBe('Não foi possível carregar o pedido.');
    expect(tela.querySelector('.pedido__card')).toBeNull();
    const tentar = tela.querySelector<HTMLButtonElement>('.error-state button')!;
    expect(texto(tentar)).toBe('Tentar novamente');

    tentar.click();
    await responder(pedido(), []);
    expect(tela.querySelector('[role="alert"]')).toBeNull();
    expect(texto(tela.querySelector('h1'))).toBe('Detalhes do pedido');
    expect(tela.querySelector('.pedido__descricao')).not.toBeNull();
  });

  // Classes globais de src/styles/: a tela não redefine cabeçalho, card, etiqueta e botão no próprio SCSS.
  it('usa as classes globais de página, card e etiqueta (CA-03)', async () => {
    await responder(pedido(), [orcamento('o1', 'Hidrofix Soluções', 'pendente', '2026-12-03')]);

    expect(tela.querySelector('.pagina__cabecalho .btn')!.className).toBe('btn btn--voltar');
    expect(tela.querySelector('h1')!.className).toBe('pagina__titulo');
    expect(tela.querySelector('.pedido__card')!.classList).toContain('card');
    expect(tela.querySelector('.pedido__titulo .etiqueta')!.className).toBe('etiqueta etiqueta--info');
    const [card] = cards();
    expect(card.classList).toContain('card');
    expect(card.classList).toContain('card--interativo');
    expect(etiquetaDe(card).className).toBe('etiqueta etiqueta--info');
    expect(tela.querySelector('app-janela')).not.toBeNull();
    expect(/\p{Extended_Pictographic}/u.test(tela.textContent ?? '')).toBe(false);
  });
});
